import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, test, vi } from "vitest";

vi.mock("../components/user/bank-statements/bankAccountsApi", () => ({
  listBankAccounts: vi.fn(),
  addBankAccount: vi.fn(),
  removeBankAccount: vi.fn(),
  accountErrorMessage: (error) =>
    error?.response?.data?.message || "The account could not be saved.",
}));

import {
  addBankAccount,
  listBankAccounts,
} from "../components/user/bank-statements/bankAccountsApi";
import { AccountPicker } from "../components/user/bank-statements/AccountPicker";

// The picker names the account a statement belongs to. The number is always
// shown masked, and a new account is selected as soon as it is saved.

const account = {
  id: "a1",
  bankName: "Bank of Baroda",
  last4: "1234",
  maskedNumber: "•••• 1234",
  label: "",
};

describe("AccountPicker", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test("lists saved accounts with masked numbers", async () => {
    listBankAccounts.mockResolvedValue({ data: { data: [account] } });

    render(<AccountPicker bankName="Bank of Baroda" value="" onChange={vi.fn()} />);

    expect(
      await screen.findByRole("option", { name: /•••• 1234/ }),
    ).toBeInTheDocument();
    expect(screen.getByRole("option", { name: /No account/i })).toBeInTheDocument();
  });

  test("saves a new account and selects it", async () => {
    listBankAccounts.mockResolvedValue({ data: { data: [] } });
    addBankAccount.mockResolvedValue({
      data: {
        data: {
          id: "a2",
          bankName: "HDFC Bank",
          last4: "5678",
          maskedNumber: "•••• 5678",
        },
      },
    });

    const onChange = vi.fn();
    const onAccountsChanged = vi.fn();

    render(
      <AccountPicker
        bankName="HDFC Bank"
        value=""
        onChange={onChange}
        onAccountsChanged={onAccountsChanged}
      />,
    );

    fireEvent.click(
      await screen.findByRole("button", { name: /Add account/i }),
    );
    fireEvent.change(screen.getByLabelText("Last 4 digits"), {
      target: { value: "5678" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Save account/i }));

    await waitFor(() =>
      expect(addBankAccount).toHaveBeenCalledWith({
        bankName: "HDFC Bank",
        last4: "5678",
      }),
    );
    expect(onChange).toHaveBeenCalledWith("a2");
    expect(onAccountsChanged).toHaveBeenCalledTimes(1);
    expect(await screen.findByText(/5678 saved\./i)).toBeInTheDocument();
  });

  test("asks for four digits before saving", async () => {
    listBankAccounts.mockResolvedValue({ data: { data: [] } });

    render(<AccountPicker bankName="HDFC Bank" value="" onChange={vi.fn()} />);

    fireEvent.click(
      await screen.findByRole("button", { name: /Add account/i }),
    );
    fireEvent.change(screen.getByLabelText("Last 4 digits"), {
      target: { value: "12" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Save account/i }));

    expect(
      await screen.findByText(/last 4 digits of the account/i),
    ).toBeInTheDocument();
    expect(addBankAccount).not.toHaveBeenCalled();
  });
});
