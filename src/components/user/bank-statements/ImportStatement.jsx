import { useCallback, useEffect, useRef, useState } from "react";
import {
  FiCheckCircle,
  FiFileText,
  FiInbox,
  FiKey,
  FiUnlock,
  FiUploadCloud,
} from "react-icons/fi";

import { useSearchParams } from "react-router-dom";
import { useStore } from "react-redux";

import { useAppDispatch, useAppSelector } from "../../../store/hooks";
import { isFresh } from "../../../store/freshness";
import { fetchExpenses } from "../../../store/slices/expensesSlice";
import { fetchIncomes } from "../../../store/slices/incomeSlice";
import {
  fetchCategories,
  selectAllCategories,
} from "../../../store/slices/categorySlice";

import AccountPicker from "./AccountPicker";
import UploadCard from "./UploadCard";
import GmailImportCard from "./GmailImportCard";
import PreviewTable from "./PreviewTable";
import ImportedStatements from "./ImportedStatements";
import {
  AUTO_DETECT_BANK,
  CONFIRM_BATCH_SIZE,
  MAX_STATEMENT_BYTES,
  bankPasswordHint,
  confirmStatementRows,
  fetchVaults,
  parseStatementFile,
  removeVaultPassword,
  statementErrorCode,
  statementErrorMessage,
  statementPatternHint,
} from "./statementApi";

// Import Statement: upload, review, confirm.
//
// The page is lazy-loaded and keeps all of its state locally. The only shared
// state it touches is the existing expenses, income and category slices, and
// only to refresh them after a successful import.

const chunk = (items, size) => {
  const batches = [];

  for (let index = 0; index < items.length; index += size) {
    batches.push(items.slice(index, index + size));
  }

  return batches;
};

const EMPTY_PROFILE = { firstName: "", dob: "", last4AccountOrMobile: "" };

export const ImportStatement = () => {
  const dispatch = useAppDispatch();
  const userId = useAppSelector((state) => state.auth?.user?._id);
  const categories = useAppSelector(selectAllCategories);

  const [bankName, setBankName] = useState("Bank of Baroda");
  const [accountID, setAccountID] = useState("");
  const [file, setFile] = useState(null);
  const [password, setPassword] = useState("");
  const [rememberPassword, setRememberPassword] = useState(true);
  const [useSavedPassword, setUseSavedPassword] = useState(false);
  const [profile, setProfile] = useState(EMPTY_PROFILE);
  const [vaults, setVaults] = useState([]);

  const [rows, setRows] = useState([]);
  const [summary, setSummary] = useState(null);
  const [result, setResult] = useState(null);
  const [notice, setNotice] = useState(null);
  const [passwordPrompt, setPasswordPrompt] = useState(null);
  // The mail a Gmail preview came from, and the mails saved in this visit.
  const [mailSource, setMailSource] = useState(null);
  const [importedMailKeys, setImportedMailKeys] = useState([]);
  // Bumped after a confirm so the saved rows and totals reload.
  const [ledgerRefresh, setLedgerRefresh] = useState(0);
  // The saved rows section reloads its account lists when an account changes.
  const savedRowsRef = useRef(null);
  // One statement source at a time: an uploaded file, or a mail attachment.
  const [source, setSource] = useState("file");
  // The Gmail card tells the page when a mailbox is linked, so the switch can
  // say so without opening the card. The states are "checking", "linked",
  // "not-linked" and "failed".
  const [gmailState, setGmailState] = useState("checking");
  const [retryPassword, setRetryPassword] = useState("");
  const [busy, setBusy] = useState(false);

  const store = useStore();
  const [searchParams, setSearchParams] = useSearchParams();

  useEffect(() => {
    if (isFresh(store.getState().category)) return;

    dispatch(fetchCategories());
  }, [dispatch, store]);

  const loadVaults = useCallback(async () => {
    try {
      const response = await fetchVaults();
      setVaults(Array.isArray(response?.data?.data) ? response.data.data : []);
    } catch {
      setVaults([]);
    }
  }, []);

  useEffect(() => {
    loadVaults();
  }, [loadVaults]);

  const resetPreview = () => {
    setRows([]);
    setSummary(null);
  };

  // One preview shape for both paths: an uploaded file and a Gmail attachment.
  const applyPreview = (data) => {
    const mapped = (data?.transactions || []).map((row) => ({
      ...row,
      category: row.suggestedCategory,
      selected: !row.isDuplicate,
    }));

    setRows(mapped);
    setSummary(data?.summary || null);
    setPasswordPrompt(null);
    setRetryPassword("");

    return mapped;
  };

  // Google sends the browser back here with the result in the query string.
  useEffect(() => {
    const result = searchParams.get("gmail");

    if (!result) return;

    if (result === "connected") {
      const mailbox = searchParams.get("mailbox");

      setNotice({
        tone: "success",
        text: `Gmail connected${mailbox ? ` (${mailbox})` : ""}. Check your statement mails below.`,
      });
    } else {
      setNotice({
        tone: "error",
        text:
          searchParams.get("code") === "GMAIL_DENIED"
            ? "Gmail access was not granted. FinTrack needs read-only access."
            : "Gmail was not connected. Try again from the card below.",
      });
    }

    setSearchParams({}, { replace: true });
  }, [searchParams, setSearchParams]);

  const handleProfileChange = (field, value) => {
    setProfile((current) => ({ ...current, [field]: value }));
  };

  const handleParse = async (overridePassword) => {
    if (!file) {
      setNotice({ tone: "error", text: "Choose a CSV or PDF statement first." });
      return;
    }

    if (file.size > MAX_STATEMENT_BYTES) {
      setNotice({
        tone: "error",
        text: "This file is larger than the 5 MB limit. Split the statement and upload it in parts.",
      });
      return;
    }

    const attemptPassword =
      typeof overridePassword === "string" ? overridePassword : password;

    setBusy(true);
    setNotice(null);
    setResult(null);
    // An uploaded file is not a mail, so no mail mark applies.
    setMailSource(null);

    const formData = new FormData();
    formData.append("file", file);
    formData.append("bankName", bankName);

    if (attemptPassword) formData.append("password", attemptPassword);
    if (useSavedPassword) formData.append("useSavedPassword", "true");
    if (rememberPassword && attemptPassword) formData.append("savePassword", "true");
    if (profile.firstName) formData.append("firstName", profile.firstName);
    if (profile.dob) formData.append("dob", profile.dob);
    if (profile.last4AccountOrMobile) {
      formData.append("last4AccountOrMobile", profile.last4AccountOrMobile);
    }

    try {
      const response = await parseStatementFile(formData, file.size);
      const data = response?.data?.data;

      const mapped = applyPreview(data);

      if (data?.vaultUpdated) {
        setPassword("");
        loadVaults();
      }

      if (data?.detectedBankName && bankName === AUTO_DETECT_BANK) {
        setBankName(data.detectedBankName);
      }

      if (mapped.length === 0) {
        setNotice({
          tone: "error",
          text: "No transactions were found in this statement.",
        });
      } else if (data?.detectedBankName) {
        setNotice({
          tone: "success",
          text: `Detected ${data.detectedBankName}. ${mapped.length} rows parsed.`,
        });
      }
    } catch (error) {
      const code = statementErrorCode(error);
      const data = error?.response?.data || {};

      setNotice({ tone: "error", text: statementErrorMessage(error, file) });

      if (code === "PDF_PASSWORD_REQUIRED" || code === "INVALID_PDF_PASSWORD") {
        setPasswordPrompt({
          bankName: data.bankName || bankName,
          hint: statementPatternHint(error) || bankPasswordHint(bankName),
          reason: data.reason || "",
        });
      }
    } finally {
      setBusy(false);
    }
  };

  const handleToggle = (index) => {
    setRows((current) =>
      current.map((row) =>
        row.index === index && !row.isDuplicate
          ? { ...row, selected: !row.selected }
          : row,
      ),
    );
  };

  const handleCategoryChange = (index, category) => {
    setRows((current) =>
      current.map((row) => (row.index === index ? { ...row, category } : row)),
    );
  };

  const handleMerchantChange = (index, merchant) => {
    setRows((current) =>
      current.map((row) =>
        row.index === index ? { ...row, merchantOrPayee: merchant } : row,
      ),
    );
  };

  const handleConfirm = async () => {
    const selected = rows.filter((row) => row.selected && !row.isDuplicate);

    if (selected.length === 0) {
      setNotice({
        tone: "error",
        text: "Select at least one new transaction to import.",
      });
      return;
    }

    setBusy(true);
    setNotice(null);

    const totals = { imported: 0, duplicates: 0, failed: 0 };
    let accountLabel = "";

    try {
      for (const batch of chunk(selected, CONFIRM_BATCH_SIZE)) {
        const response = await confirmStatementRows({
          bankName,
          fileName: file?.name,
          ...(accountID ? { bankAccountID: accountID } : {}),
          // The server writes the Imported mark with the rows, so the page
          // does not need a second request that a closed tab could lose.
          ...(mailSource ? { sourceMail: mailSource } : {}),
          transactions: batch.map((row) => ({
            date: row.date,
            type: row.type,
            amount: row.amount,
            description: row.description,
            ref: row.reference,
            merchantOrPayee: row.merchantOrPayee,
            paymentMode: row.paymentMode,
            category: row.category,
          })),
        });

        const data = response?.data?.data;

        if (data?.bankAccount) {
          accountLabel = `${data.bankAccount.bankName} ${data.bankAccount.maskedNumber}`;
        }

        totals.imported += data?.imported || 0;
        totals.duplicates += data?.duplicates || 0;
        totals.failed += data?.failed || 0;
      }

      // The server already saved the mark with the rows. This only updates
      // the badge on the page without a reload.
      if (totals.imported > 0 && mailSource) {
        const key = `${mailSource.messageId}:${mailSource.attachmentId}`;

        setImportedMailKeys((current) =>
          current.includes(key) ? current : [...current, key],
        );
      }

      setMailSource(null);
      setResult(totals);
      setLedgerRefresh((current) => current + 1);
      resetPreview();
      setFile(null);
      setPassword("");

      dispatch(fetchExpenses({}));
      dispatch(fetchIncomes(userId));
      dispatch(fetchCategories());

      setNotice({
        tone: totals.failed > 0 ? "warning" : "success",
        text: `${totals.imported} transactions imported${accountLabel ? ` to ${accountLabel}` : ""}. ${totals.duplicates} duplicates skipped. ${totals.failed} rows could not be saved.`,
      });
    } catch (error) {
      setNotice({ tone: "error", text: statementErrorMessage(error) });
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteVault = async (bank) => {
    try {
      await removeVaultPassword(bank);
      await loadVaults();
      setUseSavedPassword(false);
      setNotice({
        tone: "success",
        text: `The saved password for ${bank} was deleted.`,
      });
    } catch (error) {
      setNotice({ tone: "error", text: statementErrorMessage(error) });
    }
  };

  const selectedCount = rows.filter(
    (row) => row.selected && !row.isDuplicate,
  ).length;

  return (
    <div className="space-y-3 text-card-foreground">
      <header className="overflow-hidden rounded-xl border border-border bg-card">
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary ring-1 ring-primary/20">
              <FiUploadCloud size={16} />
            </span>
            <div>
              <h1 className="font-[var(--font-display)] text-[0.95rem] font-bold tracking-tight">
                Import statement
              </h1>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Choose the account, add the statement, then review the rows
                before they reach your ledger.
              </p>
            </div>
          </div>

          {result && (
            <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-[11px] font-medium text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
              <FiCheckCircle size={12} />
              Last import: {result.imported} saved · {result.duplicates}{" "}
              duplicates · {result.failed} failed
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-border bg-muted/40 px-4 py-1.5 text-[11px] text-muted-foreground">
          <span>CSV or PDF, up to 5 MB</span>
          <span aria-hidden="true" className="hidden sm:inline">
            ·
          </span>
          <span>Password-protected PDFs supported</span>
          <span aria-hidden="true" className="hidden sm:inline">
            ·
          </span>
          <span>Nothing is saved until you confirm</span>
        </div>
      </header>

      {notice && (
        <div
          role="status"
          className={`rounded-lg border px-3 py-2 text-xs ${
            notice.tone === "error"
              ? "border-destructive/30 bg-destructive/5 text-destructive"
              : notice.tone === "warning"
                ? "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300"
                : "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300"
          }`}
        >
          {notice.text}
        </div>
      )}

      {passwordPrompt && (
        <section className="rounded-xl border border-amber-200 bg-amber-50/70 p-3 dark:border-amber-500/30 dark:bg-amber-500/10">
          <div className="flex items-start gap-2">
            <FiKey size={15} className="mt-0.5 shrink-0 text-amber-700" />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-amber-800">
                {passwordPrompt.reason === "INVALID_PASSWORD"
                  ? `That password did not unlock the ${passwordPrompt.bankName} PDF.`
                  : `The ${passwordPrompt.bankName} PDF is password protected.`}
              </p>
              <p className="mt-0.5 text-[11px] leading-snug text-amber-700">
                {passwordPrompt.hint}
              </p>

              <div className="mt-2 flex flex-wrap items-center gap-2">
                <input
                  type="password"
                  value={retryPassword}
                  onChange={(event) => setRetryPassword(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" && retryPassword) {
                      handleParse(retryPassword);
                    }
                  }}
                  placeholder="Enter the PDF password"
                  autoComplete="new-password"
                  className="min-h-10 w-full rounded-md border border-amber-300 bg-card px-2.5 py-1.5 text-xs text-card-foreground focus:border-primary focus:outline-none dark:border-amber-500/40 sm:w-56"
                />
                <button
                  type="button"
                  onClick={() => handleParse(retryPassword)}
                  disabled={busy || !retryPassword}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground disabled:opacity-50"
                >
                  <FiUnlock size={12} />
                  {busy ? "Unlocking…" : "Unlock and parse"}
                </button>
                <button
                  type="button"
                  onClick={() => setPasswordPrompt(null)}
                  className="inline-flex min-h-10 items-center px-1 text-[11px] font-medium text-amber-700 hover:underline dark:text-amber-300"
                >
                  Dismiss
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      <AccountPicker
        step={1}
        bankName={bankName}
        value={accountID}
        onChange={setAccountID}
        onAccountsChanged={() => savedRowsRef.current?.reload()}
        disabled={busy}
      />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div
          role="group"
          aria-label="Statement source"
          className="inline-flex w-full rounded-lg border border-border bg-muted/60 p-0.5 sm:w-auto"
        >
          <button
            type="button"
            onClick={() => setSource("file")}
            aria-pressed={source === "file"}
            className={`inline-flex min-h-10 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-md px-3 text-xs font-semibold transition-colors sm:min-h-0 sm:flex-none sm:py-1.5 ${
              source === "file"
                ? "bg-card text-card-foreground shadow-sm"
                : "text-muted-foreground hover:text-card-foreground"
            }`}
          >
            <FiFileText size={11} />
            Upload file
          </button>
          <button
            type="button"
            onClick={() => setSource("gmail")}
            aria-pressed={source === "gmail"}
            className={`inline-flex min-h-10 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-md px-3 text-xs font-semibold transition-colors sm:min-h-0 sm:flex-none sm:py-1.5 ${
              source === "gmail"
                ? "bg-card text-card-foreground shadow-sm"
                : "text-muted-foreground hover:text-card-foreground"
            }`}
          >
            <FiInbox size={11} />
            <span className="hidden sm:inline">From Gmail</span>
            <span className="sm:hidden">Gmail</span>
            <span
              className={`ml-0.5 inline-flex max-w-full items-center justify-center gap-1 whitespace-nowrap rounded-full border px-1 py-0.5 text-[9px] font-semibold uppercase tracking-wide ${
                gmailState === "linked"
                  ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300"
                  : "border-border bg-muted text-muted-foreground"
              }`}
            >
              <span
                className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                  gmailState === "linked"
                    ? "bg-emerald-500"
                    : "bg-muted-foreground/60"
                }`}
                aria-hidden="true"
              />
              {gmailState === "linked"
                ? "Linked"
                : gmailState === "not-linked"
                  ? "Not linked"
                  : gmailState === "failed"
                    ? "Could not check"
                    : "Checking"}
            </span>
          </button>
        </div>

        <p className="text-[11px] text-muted-foreground">
          Pick one source. You can switch at any time.
        </p>
      </div>

      {/* Both cards stay mounted, so a fetched mail list survives a switch.
          Only the chosen source is shown. */}
      <div className={source === "file" ? "" : "hidden"}>
        <UploadCard
          step={2}
          bankName={bankName}
          onBankChange={(value) => {
            setBankName(value);
            setUseSavedPassword(false);
          }}
          file={file}
          onFileChange={(value) => {
            setFile(value);
            resetPreview();
            setNotice(null);
            setPasswordPrompt(null);
          }}
          password={password}
          onPasswordChange={setPassword}
          rememberPassword={rememberPassword}
          onRememberChange={setRememberPassword}
          useSavedPassword={useSavedPassword}
          onUseSavedChange={setUseSavedPassword}
          vaults={vaults}
          onDeleteVault={handleDeleteVault}
          profile={profile}
          onProfileChange={handleProfileChange}
          onParse={() => handleParse()}
          busy={busy}
        />
      </div>

      <div className={source === "gmail" ? "" : "hidden"}>
        <GmailImportCard
          step={2}
          bankName={bankName}
          password={password}
          importedKeys={importedMailKeys}
          onStatusChange={(next, failed) =>
            setGmailState(
              failed ? "failed" : next?.connected ? "linked" : "not-linked",
            )
          }
          onPreview={(data, mail) => {
            applyPreview(data);
            setMailSource(mail || null);
            setNotice(null);
          }}
        />
      </div>

      {rows.length > 0 && (
        <PreviewTable
          step={3}
          rows={rows}
          summary={summary}
          categories={categories}
          selectedCount={selectedCount}
          onToggle={handleToggle}
          onCategoryChange={handleCategoryChange}
          onMerchantChange={handleMerchantChange}
          onConfirm={handleConfirm}
          onCancel={resetPreview}
          busy={busy}
        />
      )}

      {/* A new key reloads the saved rows after each confirm. */}
      <ImportedStatements key={ledgerRefresh} ref={savedRowsRef} />
    </div>
  );
};

export default ImportStatement;
