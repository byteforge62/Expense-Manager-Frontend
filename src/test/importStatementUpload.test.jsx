import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, test, vi } from "vitest";
import { configureStore } from "@reduxjs/toolkit";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";

// Keep the real bank list and hints; only the network calls are replaced.
vi.mock("../components/user/bank-statements/statementApi", async (importOriginal) => {
  const actual = await importOriginal();

  return {
    ...actual,
    fetchVaults: vi.fn(async () => ({ data: { data: [] } })),
    parseStatementFile: vi.fn(),
  };
});

// Both cards mount with the page, so the Gmail card asks for its status.
vi.mock("../components/user/bank-statements/gmailImportApi", async (importOriginal) => {
  const actual = await importOriginal();

  return {
    ...actual,
    getGmailStatus: vi.fn(async () => ({
      data: {
        data: {
          provider: "gmail",
          configured: true,
          connected: true,
          email: "me@mail.com",
        },
      },
    })),
  };
});

import { getGmailStatus } from "../components/user/bank-statements/gmailImportApi";
import authReducer from "../store/slices/authSlice";
import categoryReducer from "../store/slices/categorySlice";
import ImportStatement from "../components/user/bank-statements/ImportStatement";
import { parseStatementFile } from "../components/user/bank-statements/statementApi";

const makeStore = () =>
  configureStore({
    reducer: { auth: authReducer, category: categoryReducer },
    preloadedState: {
      auth: { ...authReducer(undefined, { type: "@@init" }), user: { _id: "u1" } },
      // Fresh categories: the page then skips its mount fetch.
      category: {
        ...categoryReducer(undefined, { type: "@@init" }),
        lastFetchedAt: Date.now(),
      },
    },
  });

const renderPage = () =>
  render(
    <Provider store={makeStore()}>
      <MemoryRouter>
        <ImportStatement />
      </MemoryRouter>
    </Provider>,
  );

const uploadFile = (container, file) => {
  const input = container.querySelector('input[type="file"]');

  fireEvent.change(input, { target: { files: [file] } });
  fireEvent.click(screen.getByRole("button", { name: /Parse statement/i }));
};

const pdfFile = (name = "march-statement.pdf") =>
  new File(["%PDF-1.4 test"], name, { type: "application/pdf" });

describe("ImportStatement upload failures", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test("shows on the switch that a mailbox is linked", async () => {
    renderPage();

    expect(await screen.findByText("Linked")).toBeInTheDocument();
  });

  test("shows Not linked on the switch when no mailbox is linked", async () => {
    getGmailStatus.mockResolvedValueOnce({
      data: { data: { provider: "gmail", configured: true, connected: false } },
    });

    renderPage();

    expect(await screen.findByText("Not linked")).toBeInTheDocument();
  });

  test("shows Could not check on the switch when the status fails", async () => {
    getGmailStatus.mockRejectedValueOnce(new Error("Network Error"));

    renderPage();

    expect(await screen.findByText("Could not check")).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", { name: /try the status check again/i }),
    );

    expect(await screen.findByText("Linked")).toBeInTheDocument();
  });

  test("names the file and the server code when the file never arrived", async () => {
    parseStatementFile.mockRejectedValue({
      response: {
        status: 400,
        data: {
          success: false,
          code: "STATEMENT_FILE_REQUIRED",
          message: "Select a CSV or PDF bank statement to upload.",
        },
      },
    });

    const { container } = renderPage();

    uploadFile(container, pdfFile());

    const notice = await screen.findByRole("status");

    await waitFor(() => expect(notice).toHaveTextContent("march-statement.pdf"));
    expect(notice).toHaveTextContent("STATEMENT_FILE_REQUIRED");
  });

  test("names the file and the server code when the type was rejected", async () => {
    parseStatementFile.mockRejectedValue({
      response: {
        status: 415,
        data: {
          success: false,
          code: "UNSUPPORTED_STATEMENT_FILE",
          message: "Upload a CSV or PDF bank statement.",
        },
      },
    });

    const { container } = renderPage();

    uploadFile(container, pdfFile("scan.pdf"));

    const notice = await screen.findByRole("status");

    await waitFor(() => expect(notice).toHaveTextContent("scan.pdf"));
    expect(notice).toHaveTextContent("UNSUPPORTED_STATEMENT_FILE");
  });
});
