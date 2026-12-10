import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";

vi.mock("sonner", () => {
  const toast = Object.assign(vi.fn(), {
    success: vi.fn(),
    error: vi.fn(),
    info: vi.fn(),
    warning: vi.fn(),
    promise: vi.fn(),
    dismiss: vi.fn(),
  });

  return { toast };
});

import { toast } from "sonner";
import { describeApiError, notify } from "../utils/notify";

const httpError = (status, data = {}) => ({
  response: { status, data },
});

describe("describeApiError", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("maps a rate limit to a calm retry message", () => {
    const mapped = describeApiError(httpError(429));

    expect(mapped.title).toBe("Slow down — rate limit reached");
    expect(mapped.description).toContain("few seconds");
  });

  it("maps a locked statement to the password hint", () => {
    const mapped = describeApiError(
      httpError(422, { code: "PDF_PASSWORD_REQUIRED" }),
    );

    expect(mapped.title).toBe("Statement locked");
    expect(mapped.description).toContain("PDF password");
  });

  it("maps an invalid PDF password the same way", () => {
    const mapped = describeApiError(
      httpError(422, { code: "INVALID_PDF_PASSWORD" }),
    );

    expect(mapped.title).toBe("Statement locked");
  });

  it("maps 413 to the proxy limit message", () => {
    const mapped = describeApiError(httpError(413));

    expect(mapped.title).toBe("File too large");
    expect(mapped.description).toContain("4.5 MB");
  });

  it("maps a cold start to a retry action", () => {
    const retry = vi.fn();
    const mapped = describeApiError(httpError(504), "", { retry });

    expect(mapped.title).toBe("Server is waking up");
    expect(mapped.action).toEqual({ label: "Retry", onClick: retry });
  });

  it("maps a dropped connection to the same retry message", () => {
    const mapped = describeApiError({ message: "Network Error" });

    expect(mapped.title).toBe("Server is waking up");
  });

  it("reports offline before any status mapping", () => {
    vi.spyOn(navigator, "onLine", "get").mockReturnValue(false);

    const mapped = describeApiError(httpError(500));

    expect(mapped.title).toBe("You're offline");
  });

  it("falls back to the caller context and the server message", () => {
    const mapped = describeApiError(
      httpError(400, { message: "Amount must be positive" }),
      "Could not save the expense",
    );

    expect(mapped.title).toBe("Could not save the expense");
    expect(mapped.description).toBe("Amount must be positive");
  });
});

describe("notify", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("shows a success toast with an action", () => {
    const action = { label: "View", onClick: vi.fn() };

    notify.success("Expense added", "₹450 at Zomato", action);

    expect(toast.success).toHaveBeenCalledWith(
      "Expense added",
      expect.objectContaining({ description: "₹450 at Zomato", action }),
    );
  });

  it("shows the mapped error through toast.error", () => {
    notify.apiError(httpError(429));

    expect(toast.error).toHaveBeenCalledWith(
      "Slow down — rate limit reached",
      expect.objectContaining({ description: expect.stringContaining("few seconds") }),
    );
  });

  it("keeps one offline toast id so it can be replaced", () => {
    notify.offline();
    notify.online();

    expect(toast.error).toHaveBeenCalledWith(
      "You're offline",
      expect.objectContaining({ id: "fintrack-offline", duration: Infinity }),
    );
    expect(toast.success).toHaveBeenCalledWith(
      "Back online",
      expect.objectContaining({ id: "fintrack-offline" }),
    );
  });

  it("forwards a promise to sonner", () => {
    const promise = Promise.resolve({ id: 1 });

    notify.promise(promise, {
      loading: "Uploading…",
      success: "Uploaded",
      error: "Upload failed",
    });

    expect(toast.promise).toHaveBeenCalledWith(
      promise,
      expect.objectContaining({ loading: "Uploading…" }),
    );
  });
});
