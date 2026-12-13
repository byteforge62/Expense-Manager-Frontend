import { useCallback, useEffect, useState } from "react";
import { FiCreditCard, FiPlus, FiTrash2 } from "react-icons/fi";

import {
  accountErrorMessage,
  addBankAccount,
  listBankAccounts,
  removeBankAccount,
} from "./bankAccountsApi";
import { AUTO_DETECT_BANK } from "./statementApi";

// Account picker for statement import.
//
// One mailbox can hold statements for several accounts, so the user names the
// account before the rows are saved. Only the last four digits are stored, and
// the number is shown masked, for example •••• 1234.

const sortAccounts = (accounts) =>
  [...accounts].sort((a, b) =>
    `${a.bankName}${a.last4}`.localeCompare(`${b.bankName}${b.last4}`),
  );

export const AccountPicker = ({
  step,
  bankName,
  value,
  onChange,
  onAccountsChanged,
  disabled = false,
}) => {
  const [accounts, setAccounts] = useState([]);
  const [adding, setAdding] = useState(false);
  const [newBank, setNewBank] = useState("");
  const [last4, setLast4] = useState("");
  const [note, setNote] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const response = await listBankAccounts();
      setAccounts(
        Array.isArray(response?.data?.data) ? response.data.data : [],
      );
    } catch (error) {
      setNote({ tone: "error", text: accountErrorMessage(error) });
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openAdd = () => {
    setAdding(true);
    setNote(null);
    setNewBank(bankName && bankName !== AUTO_DETECT_BANK ? bankName : "");
    setLast4("");
  };

  const handleAdd = async () => {
    if (!/^\d{4}$/.test(last4)) {
      setNote({ tone: "error", text: "Enter the last 4 digits of the account." });
      return;
    }

    if (newBank.trim().length < 2) {
      setNote({ tone: "error", text: "Type the bank name." });
      return;
    }

    setBusy(true);
    setNote(null);

    try {
      const response = await addBankAccount({
        bankName: newBank.trim(),
        last4,
      });
      const account = response?.data?.data;

      setAccounts((current) => sortAccounts([...current, account]));
      onChange?.(account.id);
      onAccountsChanged?.();
      setAdding(false);
      setLast4("");
      setNote({
        tone: "success",
        text: `${account.bankName} ${account.maskedNumber} saved.`,
      });
    } catch (error) {
      setNote({ tone: "error", text: accountErrorMessage(error) });
    } finally {
      setBusy(false);
    }
  };

  const handleRemove = async () => {
    const account = accounts.find((item) => item.id === value);

    if (!account) return;

    setBusy(true);
    setNote(null);

    try {
      await removeBankAccount(account.id);
      setAccounts((current) =>
        current.filter((item) => item.id !== account.id),
      );
      onChange?.("");
      onAccountsChanged?.();
      setNote({
        tone: "success",
        text: `${account.maskedNumber} removed from your accounts.`,
      });
    } catch (error) {
      setNote({ tone: "error", text: accountErrorMessage(error) });
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="rounded-xl border border-border bg-card p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          {step ? (
            <span className="mb-1 inline-flex rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-primary ring-1 ring-primary/20">
              Step {step}
            </span>
          ) : null}
          <h2 className="flex items-center gap-1.5 text-sm font-semibold text-card-foreground">
            <FiCreditCard size={14} className="text-primary" />
            Account
          </h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Pick the account this statement belongs to. Only the last 4 digits
            are saved.
          </p>
        </div>

        {!adding && (
          <button
            type="button"
            onClick={openAdd}
            disabled={disabled || busy}
            className="inline-flex min-h-9 items-center gap-1 rounded-md border border-border px-2.5 py-1.5 text-[11px] font-medium text-muted-foreground hover:border-primary/40 hover:text-primary disabled:opacity-50"
          >
            <FiPlus size={11} />
            Add account
          </button>
        )}
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-2">
        <select
          value={value || ""}
          onChange={(event) => onChange?.(event.target.value)}
          disabled={disabled || busy}
          aria-label="Statement account"
          className="h-10 w-full rounded-md border border-border bg-card px-2.5 text-xs text-card-foreground focus:border-primary focus:outline-none disabled:opacity-50 sm:h-8 sm:w-auto sm:min-w-56"
        >
          <option value="">No account</option>
          {accounts.map((account) => (
            <option key={account.id} value={account.id}>
              {account.bankName} {account.maskedNumber}
              {account.label ? ` · ${account.label}` : ""}
            </option>
          ))}
        </select>

        {value && (
          <button
            type="button"
            onClick={handleRemove}
            disabled={disabled || busy}
            className="inline-flex min-h-9 items-center gap-1 rounded-md border border-border px-2.5 py-1.5 text-[11px] font-medium text-muted-foreground hover:border-destructive/40 hover:text-destructive disabled:opacity-50"
          >
            <FiTrash2 size={11} />
            Remove
          </button>
        )}
      </div>

      {adding && (
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <input
            type="text"
            value={newBank}
            onChange={(event) => setNewBank(event.target.value)}
            placeholder="Bank name"
            aria-label="Bank name"
            className="min-h-10 w-full rounded-md border border-border bg-card px-2.5 py-1.5 text-xs text-card-foreground focus:border-primary focus:outline-none sm:min-h-0 sm:w-44"
          />
          <input
            type="text"
            inputMode="numeric"
            value={last4}
            maxLength={4}
            onChange={(event) =>
              setLast4(event.target.value.replace(/\D/g, "").slice(0, 4))
            }
            onKeyDown={(event) => {
              if (event.key === "Enter") handleAdd();
            }}
            placeholder="Last 4 digits"
            aria-label="Last 4 digits"
            className="min-h-10 w-28 rounded-md border border-border bg-card px-2.5 py-1.5 text-xs text-card-foreground focus:border-primary focus:outline-none sm:min-h-0 sm:w-32"
          />
          <button
            type="button"
            onClick={handleAdd}
            disabled={busy}
            className="inline-flex min-h-10 items-center gap-1 rounded-md bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground disabled:opacity-50 sm:min-h-0"
          >
            {busy ? "Saving…" : "Save account"}
          </button>
          <button
            type="button"
            onClick={() => {
              setAdding(false);
              setNote(null);
            }}
            className="inline-flex min-h-10 items-center px-1 text-[11px] font-medium text-muted-foreground hover:underline sm:min-h-0"
          >
            Cancel
          </button>
        </div>
      )}

      {note && (
        <p
          role="status"
          className={`mt-2 rounded-md border px-2.5 py-1.5 text-[11px] leading-snug ${
            note.tone === "error"
              ? "border-destructive/30 bg-destructive/5 text-destructive"
              : "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300"
          }`}
        >
          {note.text}
        </p>
      )}
    </section>
  );
};

export default AccountPicker;
