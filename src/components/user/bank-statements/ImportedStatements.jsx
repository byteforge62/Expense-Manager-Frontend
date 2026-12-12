import { useCallback, useEffect, useState } from "react";
import { FiCreditCard } from "react-icons/fi";

import { listBankAccounts } from "./bankAccountsApi";
import {
  assignStatementAccount,
  fetchImportedRows,
  statementErrorMessage,
} from "./statementApi";

// Saved statement rows, with the account each row came from and a simple
// total per account. The totals cover every saved row, so the user can see
// which account the spending came from, not only the rows on this screen.
// Rows imported before accounts existed have no account; one saved account
// can be set on all of them here.

const rupees = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
});

const formatDate = (value) => {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const accountLabel = (account) => {
  if (!account) return "No account";

  return `${account.bankName} ${account.maskedNumber}`.trim();
};

export const ImportedStatements = () => {
  const [data, setData] = useState(null);
  const [savedAccounts, setSavedAccounts] = useState([]);
  const [chosenAccount, setChosenAccount] = useState("");
  const [assigning, setAssigning] = useState(false);
  const [error, setError] = useState("");
  const [note, setNote] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setBusy(true);
    setError("");

    try {
      const response = await fetchImportedRows();

      setData(response?.data?.data || null);
    } catch (requestError) {
      setError(statementErrorMessage(requestError));
    } finally {
      setBusy(false);
    }
  }, []);

  const loadAccounts = useCallback(async () => {
    try {
      const response = await listBankAccounts();

      setSavedAccounts(
        Array.isArray(response?.data?.data) ? response.data.data : [],
      );
    } catch {
      setSavedAccounts([]);
    }
  }, []);

  useEffect(() => {
    load();
    loadAccounts();
  }, [load, loadAccounts]);

  const handleAssign = async () => {
    if (!chosenAccount) return;

    setAssigning(true);
    setNote(null);

    try {
      const response = await assignStatementAccount(chosenAccount);
      const result = response?.data?.data;
      const updated = result?.updated || 0;

      setNote({
        tone: "success",
        text: `${updated} ${updated === 1 ? "row" : "rows"} set to ${accountLabel(result?.account)}.`,
      });
      setChosenAccount("");
      await load();
    } catch (requestError) {
      setNote({ tone: "error", text: statementErrorMessage(requestError) });
    } finally {
      setAssigning(false);
    }
  };

  const rows = data?.rows || [];
  const accounts = data?.accounts || [];
  const unassignedCount = accounts.find((entry) => !entry.account)?.count || 0;

  return (
    <section className="rounded-xl border border-border bg-card p-4">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="flex items-center gap-1.5 text-sm font-semibold text-card-foreground">
            <FiCreditCard size={14} className="text-primary" />
            Imported rows
          </h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Rows you saved from statements. The totals cover every saved row for
            each account.
          </p>
        </div>

        {busy && (
          <span className="text-[11px] text-muted-foreground">Loading…</span>
        )}
      </div>

      {error && (
        <p
          role="status"
          className="mt-2 rounded-md border border-destructive/30 bg-destructive/5 px-2.5 py-1.5 text-[11px] text-destructive"
        >
          {error}
        </p>
      )}

      {!error && !busy && rows.length === 0 && (
        <p className="mt-3 text-xs text-muted-foreground">
          No statement rows are saved yet. Import a statement above to see the
          rows and the total for each account.
        </p>
      )}

      {accounts.length > 0 && (
        <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {accounts.map((entry) => (
            <div
              key={entry.account?.id || "no-account"}
              className="rounded-lg border border-border bg-muted/40 px-3 py-2"
            >
              <p className="text-[11px] font-semibold text-card-foreground">
                {accountLabel(entry.account)}
              </p>
              <p className="text-[10px] text-muted-foreground">
                {entry.count} {entry.count === 1 ? "row" : "rows"}
              </p>
              <p className="mt-1 text-[11px] tabular-nums text-destructive">
                Spent {rupees.format(entry.debit)}
              </p>
              <p className="text-[11px] tabular-nums text-emerald-600">
                Received {rupees.format(entry.credit)}
              </p>
            </div>
          ))}
        </div>
      )}

      {unassignedCount > 0 && (
        <div className="mt-3 rounded-lg border border-border bg-muted/30 px-3 py-2">
          <p className="text-[11px] font-semibold text-card-foreground">
            {unassignedCount} {unassignedCount === 1 ? "row has" : "rows have"}{" "}
            no account
          </p>
          <p className="mt-0.5 text-[10px] leading-snug text-muted-foreground">
            Older imports have no account. Set one saved account on all of
            them, so they show where they came from.
          </p>

          {savedAccounts.length === 0 ? (
            <p className="mt-1 text-[11px] text-muted-foreground">
              Save an account in the Account card above, then set it here.
            </p>
          ) : (
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <select
                value={chosenAccount}
                onChange={(event) => setChosenAccount(event.target.value)}
                disabled={assigning}
                aria-label="Account for rows without one"
                className="min-w-56 rounded-md border border-border bg-card px-2.5 py-1.5 text-xs text-card-foreground focus:border-primary focus:outline-none disabled:opacity-50"
              >
                <option value="">Choose an account</option>
                {savedAccounts.map((account) => (
                  <option key={account.id} value={account.id}>
                    {account.bankName} {account.maskedNumber}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={handleAssign}
                disabled={assigning || !chosenAccount}
                className="rounded-md bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50"
              >
                {assigning ? "Setting…" : "Set account"}
              </button>
            </div>
          )}

        </div>
      )}

      {note && (
        <p
          role="status"
          className={`mt-2 rounded-md border px-2.5 py-1.5 text-[11px] leading-snug ${
            note.tone === "error"
              ? "border-destructive/30 bg-destructive/5 text-destructive"
              : "border-emerald-200 bg-emerald-50 text-emerald-700"
          }`}
        >
          {note.text}
        </p>
      )}

      {rows.length > 0 && (
        <div className="mt-3 max-h-80 overflow-auto rounded-lg border border-border">
          <table className="w-full min-w-[620px] border-collapse text-xs">
            <thead className="sticky top-0 z-10 bg-muted text-left text-[10px] uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="px-3 py-2 font-semibold">Date</th>
                <th className="px-2 py-2 font-semibold">Merchant / payee</th>
                <th className="px-2 py-2 font-semibold">Account</th>
                <th className="px-2 py-2 text-right font-semibold">Amount</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} className="border-t border-border align-top">
                  <td className="whitespace-nowrap px-3 py-2 text-[11px]">
                    {formatDate(row.date)}
                  </td>
                  <td className="px-2 py-2">
                    <p className="font-medium text-card-foreground">
                      {row.merchantOrPayee || row.description || "Unnamed"}
                    </p>
                    {row.categoryName && (
                      <p className="mt-0.5 text-[10px] text-muted-foreground">
                        {row.categoryName}
                      </p>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-2 py-2 text-[11px] text-muted-foreground">
                    {accountLabel(row.account)}
                  </td>
                  <td
                    className={`whitespace-nowrap px-2 py-2 text-right font-semibold tabular-nums ${
                      row.type === "CREDIT"
                        ? "text-emerald-600"
                        : "text-destructive"
                    }`}
                  >
                    {row.type === "CREDIT" ? "+" : "−"}
                    {rupees.format(row.amount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {data && data.totalRows > data.shown && (
        <p className="mt-2 text-[11px] text-muted-foreground">
          Showing the latest {data.shown} of {data.totalRows} saved rows.
        </p>
      )}
    </section>
  );
};

export default ImportedStatements;
