import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { createRef } from "react";
import { beforeEach, describe, expect, test, vi } from "vitest";

vi.mock("../components/user/bank-statements/statementApi", () => ({
  fetchImportedRows: vi.fn(),
  assignStatementAccount: vi.fn(),
  assignRowAccount: vi.fn(),
  statementErrorMessage: (error) =>
    error?.response?.data?.message ||
    "The statement could not be parsed. Check the file and try again.",
}));

vi.mock("../components/user/bank-statements/bankAccountsApi", () => ({
  listBankAccounts: vi.fn(),
}));

import { listBankAccounts } from "../components/user/bank-statements/bankAccountsApi";
import {
  assignRowAccount,
  assignStatementAccount,
  fetchImportedRows,
} from "../components/user/bank-statements/statementApi";
import { ImportedStatements } from "../components/user/bank-statements/ImportedStatements";

// Saved statement rows name the account they came from, and the totals show
// the spending per account.

const account = {
  id: "a1",
  bankName: "HDFC Bank",
  maskedNumber: "•••• 5678",
};

const payload = {
  totalRows: 3,
  shown: 2,
  limit: 100,
  accounts: [
    { account, count: 2, debit: 600, credit: 0 },
    { account: null, count: 1, debit: 0, credit: 900 },
  ],
  rows: [
    {
      id: "r1",
      date: "2026-04-02",
      type: "DEBIT",
      amount: 450,
      description: "Coffee",
      merchantOrPayee: "Cafe Coffee Day",
      categoryName: "Food",
      account,
    },
    {
      id: "r2",
      date: "2026-04-03",
      type: "CREDIT",
      amount: 900,
      description: "Salary",
      merchantOrPayee: "Salary",
      categoryName: "",
      account: null,
    },
  ],
};

describe("ImportedStatements", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    listBankAccounts.mockResolvedValue({ data: { data: [account] } });
  });

  test("shows the account and the total for each account", async () => {
    fetchImportedRows.mockResolvedValue({ data: { data: payload } });

    render(<ImportedStatements />);

    expect(
      (await screen.findAllByText("HDFC Bank •••• 5678")).length,
    ).toBeGreaterThan(0);
    expect(screen.getAllByText("No account").length).toBeGreaterThan(0);
    expect(screen.getByText(/Spent ₹600/)).toBeInTheDocument();
    expect(screen.getByText(/Received ₹900/)).toBeInTheDocument();
    expect(screen.getAllByText("Cafe Coffee Day").length).toBeGreaterThan(0);
    expect(screen.getByText(/Showing the latest 2 of 3/)).toBeInTheDocument();
  });

  test("reloads the account lists when the page asks", async () => {
    fetchImportedRows.mockResolvedValue({ data: { data: payload } });

    const ref = createRef();

    render(<ImportedStatements ref={ref} />);

    await screen.findAllByText("HDFC Bank •••• 5678");
    expect(listBankAccounts).toHaveBeenCalledTimes(1);

    act(() => ref.current.reload());

    await waitFor(() => expect(listBankAccounts).toHaveBeenCalledTimes(2));
  });

  test("says when no rows are saved", async () => {
    fetchImportedRows.mockResolvedValue({
      data: {
        data: { totalRows: 0, shown: 0, limit: 100, accounts: [], rows: [] },
      },
    });

    render(<ImportedStatements />);

    expect(
      await screen.findByText(/No statement rows are saved yet/),
    ).toBeInTheDocument();
  });

  test("sets one saved account on the rows without one", async () => {
    fetchImportedRows.mockResolvedValue({ data: { data: payload } });
    assignStatementAccount.mockResolvedValue({
      data: { data: { updated: 1, account } },
    });

    render(<ImportedStatements />);

    fireEvent.change(
      await screen.findByLabelText("Account for rows without one"),
      { target: { value: "a1" } },
    );
    fireEvent.click(screen.getByRole("button", { name: /Set account/i }));

    await waitFor(() =>
      expect(assignStatementAccount).toHaveBeenCalledWith("a1", {}),
    );
    expect(
      await screen.findByText(/1 row set to HDFC Bank •••• 5678\./),
    ).toBeInTheDocument();
    expect(fetchImportedRows).toHaveBeenCalledTimes(2);
  });

  test("sets the account on one row", async () => {
    fetchImportedRows.mockResolvedValue({ data: { data: payload } });
    assignRowAccount.mockResolvedValue({
      data: { data: { updated: 1, account } },
    });

    render(<ImportedStatements />);

    const selects = await screen.findAllByLabelText(/Account for the row on/);

    fireEvent.change(selects[selects.length - 1], {
      target: { value: "a1" },
    });

    await waitFor(() => expect(assignRowAccount).toHaveBeenCalledWith("r2", "a1"));
    expect(
      await screen.findByText(/Row set to HDFC Bank •••• 5678\./),
    ).toBeInTheDocument();
  });

  test("sends the chosen filters and clears them", async () => {
    fetchImportedRows.mockResolvedValue({ data: { data: payload } });

    render(<ImportedStatements />);

    await screen.findAllByText("HDFC Bank •••• 5678");

    fireEvent.change(screen.getByLabelText("Filter by type"), {
      target: { value: "CREDIT" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Apply filters/i }));

    await waitFor(() =>
      expect(fetchImportedRows).toHaveBeenLastCalledWith({ type: "CREDIT" }),
    );

    fireEvent.click(screen.getByRole("button", { name: /^Clear$/i }));

    await waitFor(() => expect(fetchImportedRows).toHaveBeenLastCalledWith({}));
  });

  test("shows the server message when the list fails", async () => {
    fetchImportedRows.mockRejectedValue({
      response: { data: { message: "Could not load the rows" } },
    });

    render(<ImportedStatements />);

    expect(await screen.findByText("Could not load the rows")).toBeInTheDocument();
  });
});
