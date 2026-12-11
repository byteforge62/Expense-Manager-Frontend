import { describe, expect, it } from "vitest";

import {
  AUTO_DETECT_BANK,
  BANKS,
  BANK_PASSWORD_HINTS,
  CONFIRM_BATCH_SIZE,
  MAX_STATEMENT_BYTES,
  bankPasswordHint,
  statementErrorCode,
  statementErrorMessage,
  statementPatternHint,
} from "../components/user/bank-statements/statementApi";

// The import page turns backend error codes into actionable prompts.

const withCode = (code, status = 422, extra = {}) => ({
  response: { status, data: { code, message: "backend message", ...extra } },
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
    expect(
      statementErrorMessage(
        withCode("PDF_PASSWORD_REQUIRED", 422, { reason: "INVALID_PASSWORD" }),
      ),
    ).toMatch(/did not unlock/i);
  });

  it("passes the bank pattern hint through", () => {
    expect(
      statementPatternHint(
        withCode("PDF_PASSWORD_REQUIRED", 422, {
          commonPatternHint: "SBI uses mobile + DDMM",
        }),
      ),
    ).toBe("SBI uses mobile + DDMM");
  });

  it("explains the 5 MB limit on a 413", () => {
    expect(statementErrorMessage({ response: { status: 413, data: {} } })).toMatch(
      /5 MB/,
    );
  });

  it("names the file and the server code when no file arrived", () => {
    const message = statementErrorMessage(
      withCode("STATEMENT_FILE_REQUIRED", 400),
      { name: "march-statement.pdf" },
    );

    expect(message).toContain('"march-statement.pdf"');
    expect(message).toContain("STATEMENT_FILE_REQUIRED");
  });

  it("names the file and the server code for a rejected file type", () => {
    const message = statementErrorMessage(
      withCode("UNSUPPORTED_STATEMENT_FILE", 415),
      { name: "notes.txt" },
    );

    expect(message).toContain('"notes.txt"');
    expect(message).toContain("UNSUPPORTED_STATEMENT_FILE");
  });

  it("still explains the code when the page has no file to name", () => {
    const message = statementErrorMessage(withCode("STATEMENT_FILE_REQUIRED", 400));

    expect(message).toContain("Server code: STATEMENT_FILE_REQUIRED");
  });

  it("falls back to the backend message", () => {
    expect(
      statementErrorMessage({ response: { status: 400, data: { message: "Nope" } } }),
    ).toBe("Nope");
  });
});

describe("bank list and password hints", () => {
  it("offers the ten major Indian banks plus auto-detect", () => {
    expect(BANKS).toHaveLength(11);
    expect(BANKS).toContain(AUTO_DETECT_BANK);
    expect(BANKS).toEqual(
      expect.arrayContaining([
        "Bank of Baroda",
        "State Bank of India",
        "HDFC Bank",
        "ICICI Bank",
        "Axis Bank",
        "Kotak Mahindra Bank",
        "Punjab National Bank",
        "Union Bank of India",
        "Canara Bank",
        "Yes Bank",
      ]),
    );
  });

  it("has a password hint for every bank", () => {
    for (const bank of BANKS) {
      expect(BANK_PASSWORD_HINTS[bank]).toBeTruthy();
      expect(bankPasswordHint(bank)).toBe(BANK_PASSWORD_HINTS[bank]);
    }
  });

  it("falls back to the generic hint for an unknown bank", () => {
    expect(bankPasswordHint("Some Co-op Bank")).toBe(
      BANK_PASSWORD_HINTS[AUTO_DETECT_BANK],
    );
  });
});

describe("statement import limits", () => {
  it("keeps each confirm batch under the backend row cap", () => {
    expect(CONFIRM_BATCH_SIZE).toBeLessThanOrEqual(200);
    expect(MAX_STATEMENT_BYTES).toBe(5 * 1024 * 1024);
  });
});
