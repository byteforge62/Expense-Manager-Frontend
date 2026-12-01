import { afterEach, describe, expect, it, vi } from "vitest";
import handler, { resolveBackendOrigin } from "../../api/[...path].js";

const WEB_ORIGIN = "https://expense-manager-frontend-rouge.vercel.app";
const BACKEND_ORIGIN = "https://expense-manager-backend-cxbo.onrender.com";
const originalFetch = globalThis.fetch;
const originalBackendUrl = process.env.BACKEND_URL;

const apiRequest = (path = "/api/user/login?remember=1") =>
  new Request(`${WEB_ORIGIN}${path}`, {
    method: "POST",
    headers: {
      origin: WEB_ORIGIN,
      cookie: "refreshToken=abc",
      "content-type": "application/json",
      "idempotency-key": "key-1",
      authorization: "Bearer access-token",
    },
    body: JSON.stringify({ email: "user@example.com" }),
  });

const stubFetch = (respond) => {
  const fetchMock = vi.fn(respond);
  globalThis.fetch = fetchMock;
  return fetchMock;
};

afterEach(() => {
  globalThis.fetch = originalFetch;

  if (originalBackendUrl === undefined) {
    delete process.env.BACKEND_URL;
  } else {
    process.env.BACKEND_URL = originalBackendUrl;
  }
});

describe("resolveBackendOrigin", () => {
  it("strips trailing slashes and an /api suffix", () => {
    expect(resolveBackendOrigin("https://api.example.com/")).toBe(
      "https://api.example.com",
    );
    expect(resolveBackendOrigin("https://api.example.com/api/")).toBe(
      "https://api.example.com",
    );
  });

  it("rejects empty and non-http values", () => {
    expect(resolveBackendOrigin("")).toBe("");
    expect(resolveBackendOrigin(undefined)).toBe("");
    expect(resolveBackendOrigin("localhost:3001")).toBe("");
    expect(resolveBackendOrigin("ftp://api.example.com")).toBe("");
  });
});

describe("api proxy", () => {
  it("forwards path, query, method, headers and body to the backend", async () => {
    process.env.BACKEND_URL = `${BACKEND_ORIGIN}/`;
    const fetchMock = stubFetch(
      async () =>
        new Response(JSON.stringify({ success: true }), {
          status: 200,
          headers: { "content-type": "application/json" },
        }),
    );

    const response = await handler(apiRequest());
    const [target, init] = fetchMock.mock.calls[0];

    expect(target).toBe(`${BACKEND_ORIGIN}/api/user/login?remember=1`);
    expect(init.method).toBe("POST");
    expect(new Headers(init.headers).get("origin")).toBe(WEB_ORIGIN);
    expect(new Headers(init.headers).get("cookie")).toBe("refreshToken=abc");
    expect(new Headers(init.headers).get("authorization")).toBe(
      "Bearer access-token",
    );
    expect(new Headers(init.headers).get("idempotency-key")).toBe("key-1");
    expect(new Headers(init.headers).get("host")).toBeNull();
    expect(await new Response(init.body).text()).toBe(
      JSON.stringify({ email: "user@example.com" }),
    );
    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({ success: true });
  });

  it("does not duplicate /api when BACKEND_URL already ends in it", async () => {
    process.env.BACKEND_URL = `${BACKEND_ORIGIN}/api`;
    const fetchMock = stubFetch(async () => new Response("{}", { status: 200 }));

    await handler(apiRequest("/api/expenses"));

    expect(fetchMock.mock.calls[0][0]).toBe(`${BACKEND_ORIGIN}/api/expenses`);
  });

  it("returns the upstream status and set-cookie without re-encoding the body", async () => {
    process.env.BACKEND_URL = BACKEND_ORIGIN;
    stubFetch(
      async () =>
        new Response("token-issued", {
          status: 201,
          headers: {
            "content-type": "application/json",
            "content-encoding": "gzip",
            "set-cookie": "refreshToken=new; Path=/; HttpOnly; Secure",
          },
        }),
    );

    const response = await handler(apiRequest("/api/user/refresh-token"));

    expect(response.status).toBe(201);
    expect(response.headers.get("content-encoding")).toBeNull();
    expect(response.headers.get("set-cookie")).toContain("refreshToken=new");
    await expect(response.text()).resolves.toBe("token-issued");
  });

  it("sends no body for GET requests", async () => {
    process.env.BACKEND_URL = BACKEND_ORIGIN;
    const fetchMock = stubFetch(async () => new Response("[]", { status: 200 }));

    await handler(
      new Request(`${WEB_ORIGIN}/api/expenses`, {
        method: "GET",
        headers: { origin: WEB_ORIGIN },
      }),
    );

    expect(fetchMock.mock.calls[0][1].body).toBeUndefined();
    expect(fetchMock.mock.calls[0][0]).toBe(`${BACKEND_ORIGIN}/api/expenses`);
  });

  it("reports a missing BACKEND_URL instead of serving a broken app", async () => {
    delete process.env.BACKEND_URL;
    const fetchMock = stubFetch(async () => new Response("{}"));

    const response = await handler(apiRequest());

    expect(response.status).toBe(503);
    await expect(response.json()).resolves.toMatchObject({
      success: false,
      message: expect.stringContaining("BACKEND_URL"),
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("returns 502 when the backend cannot be reached", async () => {
    process.env.BACKEND_URL = BACKEND_ORIGIN;
    stubFetch(async () => {
      throw new Error("connection refused");
    });

    const response = await handler(apiRequest());

    expect(response.status).toBe(502);
    await expect(response.json()).resolves.toMatchObject({
      message: expect.stringContaining("unreachable"),
    });
  });
});
