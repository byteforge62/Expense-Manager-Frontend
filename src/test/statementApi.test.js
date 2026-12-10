import { describe, expect, it } from "vitest";

import {
  CONFIRM_BATCH_SIZE,
  MAX_STATEMENT_BYTES,
  statementErrorCode,
  statementErrorMessage,
} from "../components/user/bank-statements/statementApi";

// The import page turns backend error codes into actionable prompts.

const withCode = (code, status = 422) => ({
  response: { status, data: { code, message: "backend message" } },
});

describe("statement error messages", () => {
  it("reads the machine code from a failed response", () => {
    expect(statementErrorCode(withCode("PDF_PASSWORD_REQUIRED"))).toBe(
      "PDF_PASSWORD_REQUIRED",
    );
    expect(statementErrorCode(new Error("network"))).toBe("");
  });

  it("asks for a password when the PDF is locked", () => {
    expect(statementErrorMessage(withCode("PDF_PASSWORD_REQUIRED"))).toMatch(
      /password protected/i,
    );
  });

  it("reports a wrong password differently from a missing one", () => {
    expect(statementErrorMessage(withCode("INVALID_PDF_PASSWORD"))).toMatch(
      /did not unlock/i,
    );
  });

  it("explains the 5 MB limit on a 413", () => {
    expect(statementErrorMessage({ response: { status: 413, data: {} } })).toMatch(
      /5 MB/,
    );
  });

  it("falls back to the backend message", () => {
    expect(
      statementErrorMessage({ response: { status: 400, data: { message: "Nope" } } }),
    ).toBe("Nope");
  });
});

describe("statement import limits", () => {
  it("keeps each confirm batch under the backend row cap", () => {
    expect(CONFIRM_BATCH_SIZE).toBeLessThanOrEqual(200);
    expect(MAX_STATEMENT_BYTES).toBe(5 * 1024 * 1024);
  });
});
