import { describe, expect, test } from "vitest";
import axiosInstance, { resolveApiBaseUrl } from "../components/utils/axiosInstance";

describe("axiosInstance configuration", () => {
  test("uses the configured VITE_API_BASE_URL and adds the API suffix when needed", () => {
    expect(resolveApiBaseUrl("https://api.example.com")).toBe("https://api.example.com/api");
    expect(axiosInstance.defaults.withCredentials).toBe(true);
  });

  test("falls back to the same-origin /api path", () => {
    expect(resolveApiBaseUrl("")).toBe("/api");
    expect(resolveApiBaseUrl("/api")).toBe("/api");
  });

  test("normalizes trailing slashes in the backend base URL", () => {
    expect(resolveApiBaseUrl("https://api.example.com/")).toBe("https://api.example.com/api");
  });

  test("never duplicates the /api segment", () => {
    expect(resolveApiBaseUrl("https://api.example.com/api")).toBe("https://api.example.com/api");
    expect(resolveApiBaseUrl("https://api.example.com/api/")).toBe("https://api.example.com/api");
    expect(resolveApiBaseUrl("https://api.example.com/v1/")).toBe("https://api.example.com/v1/api");
  });
});
