import axios from "axios";
import { describe, expect, it, vi } from "vitest";
import {
  DIRECT_API_BASE_URL,
  PROXY_UPLOAD_LIMIT_BYTES,
  resolveDirectApiBaseUrl,
  uploadMultipart,
} from "../components/utils/axiosInstance";

const DIRECT_BASE = "https://expense-manager-backend-cxbo.onrender.com/api";

const fakeClient = (...responses) => {
  const post = vi.fn();

  for (const response of responses) {
    post.mockImplementationOnce(response);
  }

  return { post };
};

const tooLarge = () => {
  const error = new Error("Request Entity Too Large");
  error.response = { status: 413 };
  return error;
};

describe("resolveDirectApiBaseUrl", () => {
  it("normalises the direct API base", () => {
    expect(resolveDirectApiBaseUrl("https://api.example.com/")).toBe(
      "https://api.example.com/api",
    );
    expect(resolveDirectApiBaseUrl("https://api.example.com/api")).toBe(
      "https://api.example.com/api",
    );
    expect(resolveDirectApiBaseUrl("")).toBe("");
    expect(resolveDirectApiBaseUrl(undefined)).toBe("");
  });
});

describe("uploadMultipart", () => {
  it("keeps an upload under the proxy cap on the same-origin proxy", async () => {
    const client = fakeClient(async () => ({ data: { ok: true } }));

    await uploadMultipart("/purchases/upload-image", new FormData(), {
      size: 1024,
      client,
      directBaseUrl: DIRECT_BASE,
    });

    expect(client.post).toHaveBeenCalledTimes(1);
    expect(client.post.mock.calls[0][2]).toEqual({
      headers: { "Content-Type": "multipart/form-data" },
    });
  });

  it("sends a real FormData as multipart, not as a JSON body", async () => {
    // The API instance defaults to application/json, and axios turns a FormData
    // into {} under that header. That was the bug: the server saw no file.
    let captured;

    const realClient = axios.create({
      headers: { "Content-Type": "application/json" },
      adapter: async (config) => {
        captured = config;
        return {
          data: { ok: true },
          status: 200,
          statusText: "OK",
          headers: {},
          config,
        };
      },
    });

    const body = new FormData();
    body.append("file", new Blob(["date,amount\n"], { type: "text/csv" }), "a.csv");

    await uploadMultipart("/bank-statements/parse", body, {
      size: 10,
      client: realClient,
      directBaseUrl: DIRECT_BASE,
    });

    expect(captured.data).toBe(body);
    expect(captured.headers.getContentType()).toBe("multipart/form-data");
  });

  it("sends an upload above the proxy cap straight to the backend", async () => {
    const client = fakeClient(async () => ({ data: { ok: true } }));

    await uploadMultipart("/purchases/upload-image", new FormData(), {
      size: PROXY_UPLOAD_LIMIT_BYTES + 1,
      client,
      directBaseUrl: DIRECT_BASE,
    });

    expect(client.post).toHaveBeenCalledTimes(1);
    expect(client.post.mock.calls[0][2]).toEqual({
      headers: { "Content-Type": "multipart/form-data" },
      baseURL: DIRECT_BASE,
    });
  });

  it("retries a 413 directly so multipart overhead cannot reject a valid file", async () => {
    const client = fakeClient(
      async () => {
        throw tooLarge();
      },
      async () => ({ data: { ok: true } }),
    );

    await uploadMultipart("/purchases/upload-image", new FormData(), {
      size: 4 * 1024 * 1024,
      client,
      directBaseUrl: DIRECT_BASE,
    });

    expect(client.post).toHaveBeenCalledTimes(2);
    expect(client.post.mock.calls[1][2]).toEqual({
      headers: { "Content-Type": "multipart/form-data" },
      baseURL: DIRECT_BASE,
    });
  });

  it("rethrows a 413 when no direct path is available", async () => {
    const client = fakeClient(async () => {
      throw tooLarge();
    });

    await expect(
      uploadMultipart("/user/upload-profile/abc", new FormData(), {
        size: 1024,
        client,
        directBaseUrl: "",
      }),
    ).rejects.toMatchObject({ response: { status: 413 } });

    expect(client.post).toHaveBeenCalledTimes(1);
  });

  it("does not retry errors other than 413", async () => {
    const forbidden = new Error("Forbidden");
    forbidden.response = { status: 403 };
    const client = fakeClient(async () => {
      throw forbidden;
    });

    await expect(
      uploadMultipart("/purchases/upload-image", new FormData(), {
        size: 1024,
        client,
        directBaseUrl: DIRECT_BASE,
      }),
    ).rejects.toBe(forbidden);

    expect(client.post).toHaveBeenCalledTimes(1);
  });

  it("has no baked-in direct origin without BACKEND_URL at build time", () => {
    expect(DIRECT_API_BASE_URL).toBe("");
  });
});
