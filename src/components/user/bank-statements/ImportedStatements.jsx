import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useState,
} from "react";
import { FiCreditCard } from "react-icons/fi";

import { listBankAccounts } from "./bankAccountsApi";
import {
  assignRowAccount,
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

const EMPTY_FILTERS = { account: "", type: "", from: "", to: "", search: "" };

export const ImportedStatements = forwardRef(function ImportedStatements(
  _props,
  ref,
) {
  const [data, setData] = useState(null);
  const [savedAccounts, setSavedAccounts] = useState([]);
  const [chosenAccount, setChosenAccount] = useState("");
  const [assigning, setAssigning] = useState(false);
  const [savingRow, setSavingRow] = useState("");
  const [draft, setDraft] = useState(EMPTY_FILTERS);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [error, setError] = useState("");
  const [note, setNote] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setBusy(true);
    setError("");

    try {
      const params = Object.fromEntries(
        Object.entries(filters).filter(([, value]) => Boolean(value)),
      );
      const response = await fetchImportedRows(params);

      setData(response?.data?.data || null);
    } catch (requestError) {
      setError(statementErrorMessage(requestError));
    } finally {
      setBusy(false);
    }
  }, [filters]);

  const changeFilter = (field, value) =>
    setDraft((current) => ({ ...current, [field]: value }));

  const handleApply = () => setFilters({ ...draft });

  const handleClear = () => {
    setDraft(EMPTY_FILTERS);
    setFilters(EMPTY_FILTERS);
  };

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

  // The account card calls this after a save or a remove, so the account
  // lists here and in the filter show the new account at once.
  useImperativeHandle(
    ref,
    () => ({
      reload: () => {
        loadAccounts();
        load();
      },
    }),
    [load, loadAccounts],
  );

  const handleAssign = async () => {
    if (!chosenAccount) return;

    setAssigning(true);
    setNote(null);

    // The same filters decide which rows change; the account filter is not
    // used, because the rows that change have no account.
    const params = Object.fromEntries(
      Object.entries(filters).filter(
        ([key, value]) => key !== "account" && Boolean(value),
      ),
    );

    try {
      const response = await assignStatementAccount(chosenAccount, params);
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

  const handleRowAccount = async (rowId, accountId) => {
    if (!accountId) return;

    setSavingRow(rowId);
    setNote(null);

    try {
      const response = await assignRowAccount(rowId, accountId);
      const result = response?.data?.data;

      setNote({
        tone: "success",
        text: `Row set to ${accountLabel(result?.account)}.`,
      });
      await load();
    } catch (requestError) {
      setNote({ tone: "error", text: statementErrorMessage(requestError) });
    } finally {
      setSavingRow("");
    }
  };

  const rows = data?.rows || [];
  const accounts = data?.accounts || [];
  const unassignedCount = accounts.find((entry) => !entry.account)?.count || 0;
  const hasFilters = Object.values(filters).some(Boolean);
  const fieldClass =
    "mt-1 block h-10 w-full rounded-md border border-border bg-card px-2.5 text-xs font-normal normal-case tracking-normal text-card-foreground focus:border-primary focus:outline-none sm:h-8";
  const labelClass =
    "text-[10px] font-semibold uppercase tracking-wide text-muted-foreground";

  // One account list for a row, used by the phone cards and the table.
  const renderAccountField = (row) => {
    if (savedAccounts.length === 0) {
      return (
        <span className="whitespace-nowrap text-[11px] text-muted-foreground">
          {accountLabel(row.account)}
        </span>
      );
    }

    return (
      <select
        value={row.account?.id || ""}
        onChange={(event) => handleRowAccount(row.id, event.target.value)}
        disabled={savingRow === row.id}
        aria-label={`Account for the row on ${formatDate(row.date)}`}
        className="h-10 w-full rounded-md border border-border bg-card px-2 text-[11px] text-card-foreground focus:border-primary focus:outline-none disabled:opacity-50 sm:h-8 sm:w-44"
      >
        {!row.account && <option value="">No account</option>}
        {row.account &&
        !savedAccounts.some((account) => account.id === row.account.id) ? (
          <option value={row.account.id}>{row.account.bankName}</option>
        ) : null}
        {savedAccounts.map((account) => (
          <option key={account.id} value={account.id}>
            {account.bankName} {account.maskedNumber}
          </option>
        ))}
      </select>
    );
  };

  return (
    <section className="rounded-xl border border-border bg-card p-4">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="flex items-center gap-1.5 text-sm font-semibold text-card-foreground">
            <FiCreditCard size={14} className="text-primary" />
            Imported rows
          </h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Rows you saved from statements, with a total for each account. The
            totals follow the filters.
          </p>
        </div>

        {busy && (
          <span className="text-[11px] text-muted-foreground">Loading…</span>
        )}
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-end">
        <label className={`${labelClass} col-span-2 sm:w-48`}>
          Account
          <select
            value={draft.account}
            onChange={(event) => changeFilter("account", event.target.value)}
            aria-label="Filter by account"
            className={fieldClass}
          >
            <option value="">All accounts</option>
            <option value="none">No account</option>
            {savedAccounts.map((account) => (
              <option key={account.id} value={account.id}>
                {account.bankName} {account.maskedNumber}
              </option>
            ))}
          </select>
        </label>

        <label className={`${labelClass} col-span-2 sm:w-36`}>
          Type
          <select
            value={draft.type}
            onChange={(event) => changeFilter("type", event.target.value)}
            aria-label="Filter by type"
            className={fieldClass}
          >
            <option value="">All types</option>
            <option value="DEBIT">Money out</option>
            <option value="CREDIT">Money in</option>
          </select>
        </label>

        <label className={labelClass}>
          From
          <input
            type="date"
            value={draft.from}
            onChange={(event) => changeFilter("from", event.target.value)}
            aria-label="From date"
            className={fieldClass}
          />
        </label>

        <label className={labelClass}>
          To
          <input
            type="date"
            value={draft.to}
            onChange={(event) => changeFilter("to", event.target.value)}
            aria-label="To date"
            className={fieldClass}
          />
        </label>

        <label className={`${labelClass} col-span-2 sm:w-44`}>
          Search
          <input
            type="text"
            value={draft.search}
            onChange={(event) => changeFilter("search", event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") handleApply();
            }}
            placeholder="Merchant or note"
            aria-label="Search rows"
            className={fieldClass}
          />
        </label>

        <button
          type="button"
          onClick={handleApply}
          className="inline-flex h-10 items-center justify-center rounded-md bg-primary px-3 text-xs font-semibold text-primary-foreground sm:h-8"
        >
          Apply filters
        </button>

        <button
          type="button"
          onClick={handleClear}
          disabled={!hasFilters && !Object.values(draft).some(Boolean)}
          className="inline-flex h-10 items-center justify-center rounded-md border border-border px-3 text-xs font-semibold text-muted-foreground hover:text-card-foreground disabled:opacity-50 sm:h-8"
        >
          Clear
        </button>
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
          {hasFilters
            ? "No saved rows match these filters. Clear the filters to see all rows."
            : "No statement rows are saved yet. Import a statement above to see the rows and the total for each account."}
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
            them here, or pick an account on a single row in the list below.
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
                className="min-h-10 w-full rounded-md border border-border bg-card px-2.5 py-1.5 text-xs text-card-foreground focus:border-primary focus:outline-none disabled:opacity-50 sm:min-h-0 sm:w-auto sm:min-w-56"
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
                className="inline-flex min-h-10 items-center justify-center rounded-md bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50 sm:min-h-0"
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
              : "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300"
          }`}
        >
          {note.text}
        </p>
      )}

      {rows.length > 0 && (
        <>
          {/* Phone: one card per row, so the account and the amount stay in
              view without a sideways scroll. */}
          <ul className="mt-3 space-y-2 sm:hidden">
            {rows.map((row) => (
              <li
                key={row.id}
                className="rounded-lg border border-border bg-muted/20 p-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-xs font-medium text-card-foreground">
                      {row.merchantOrPayee || row.description || "Unnamed"}
                    </p>
                    <p className="mt-0.5 text-[10px] text-muted-foreground">
                      {formatDate(row.date)}
                      {row.categoryName ? ` · ${row.categoryName}` : ""}
                    </p>
                  </div>
                  <p
                    className={`shrink-0 text-xs font-semibold tabular-nums ${
                      row.type === "CREDIT"
                        ? "text-emerald-600"
                        : "text-destructive"
                    }`}
                  >
                    {row.type === "CREDIT" ? "+" : "−"}
                    {rupees.format(row.amount)}
                  </p>
                </div>

                <div className="mt-2">{renderAccountField(row)}</div>
              </li>
            ))}
          </ul>

          <div className="mt-3 hidden max-h-80 overflow-auto rounded-lg border border-border sm:block">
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
                  <td className="px-2 py-2">{renderAccountField(row)}</td>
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
        </>
      )}

      {data && data.totalRows > data.shown && (
        <p className="mt-2 text-[11px] text-muted-foreground">
          Showing the latest {data.shown} of {data.totalRows} saved rows.
        </p>
      )}
    </section>
  );
});

export default ImportedStatements;
