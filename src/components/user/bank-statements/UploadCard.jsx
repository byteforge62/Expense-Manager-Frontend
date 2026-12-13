import { useRef, useState } from "react";
import {
  FiCheckCircle,
  FiChevronDown,
  FiFileText,
  FiInfo,
  FiLock,
  FiTrash2,
  FiUploadCloud,
} from "react-icons/fi";

import {
  BANKS,
  MAX_STATEMENT_BYTES,
  bankPasswordHint,
} from "./statementApi";

// Upload card: bank, file, optional PDF password, password patterns and the
// encrypted vault list.

const formatBytes = (bytes) => {
  if (!bytes) return "0 KB";
  return `${Math.round(bytes / 1024)} KB`;
};

export const UploadCard = ({
  step,
  bankName,
  onBankChange,
  file,
  onFileChange,
  password,
  onPasswordChange,
  rememberPassword,
  onRememberChange,
  useSavedPassword,
  onUseSavedChange,
  vaults,
  onDeleteVault,
  profile,
  onProfileChange,
  onParse,
  busy,
}) => {
  const inputRef = useRef(null);
  const [showPatterns, setShowPatterns] = useState(false);

  const pickFile = (nextFile) => {
    if (!nextFile) return;
    onFileChange(nextFile);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    pickFile(event.dataTransfer?.files?.[0]);
  };

  const savedForBank = vaults.some((entry) => entry.bankName === bankName);

  return (
    <section className="rounded-xl border border-border bg-card p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          {step ? (
            <span className="mb-1 inline-flex rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-primary ring-1 ring-primary/20">
              Step {step}
            </span>
          ) : null}
          <h2 className="text-sm font-semibold text-card-foreground">
            Upload statement
          </h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            CSV or password-protected PDF, up to 5 MB. Supports BoB, SBI, HDFC,
            ICICI, Axis, Kotak, PNB, Union, Canara and Yes Bank.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {vaults.length === 0 ? (
            <span className="inline-flex items-center gap-1 rounded-full border border-border bg-muted px-2.5 py-1 text-[11px] font-medium text-muted-foreground">
              <FiLock size={11} />
              No saved vault passwords
            </span>
          ) : (
            vaults.map((entry) => (
              <span
                key={entry.bankName}
                className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-1 text-[11px] font-medium text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300"
                title={entry.passwordHint || "Saved password"}
              >
                <FiLock size={10} />
                {entry.bankName}
                <button
                  type="button"
                  onClick={() => onDeleteVault(entry.bankName)}
                  aria-label={`Delete saved password for ${entry.bankName}`}
                  className="ml-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-emerald-700 hover:bg-emerald-100 hover:text-destructive dark:hover:bg-emerald-500/20"
                >
                  <FiTrash2 size={10} />
                </button>
              </span>
            ))
          )}
        </div>
      </div>

      <div className="mt-3 grid gap-3 lg:grid-cols-2">
        <div
          onDragOver={(event) => event.preventDefault()}
          onDrop={handleDrop}
          className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border bg-muted/40 px-4 py-6 text-center"
        >
          <FiUploadCloud size={22} className="text-primary" />
          <p className="mt-2 text-xs font-medium text-card-foreground">
            Drag a statement here, or choose a file
          </p>
          <p className="mt-0.5 text-[11px] text-muted-foreground">
            .csv and .pdf only
          </p>

          <input
            ref={inputRef}
            type="file"
            accept=".csv,.pdf,text/csv,application/pdf"
            className="hidden"
            onChange={(event) => pickFile(event.target.files?.[0])}
          />

          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="mt-3 inline-flex min-h-10 items-center rounded-md border border-border bg-card px-4 py-1.5 text-xs font-semibold text-card-foreground hover:border-primary/40 hover:text-primary"
          >
            Choose file
          </button>

          {file && (
            <div className="mt-3 flex max-w-full items-center gap-1.5 rounded-md bg-card px-2 py-1 text-[11px] text-card-foreground">
              <FiFileText size={12} className="shrink-0 text-primary" />
              <span className="truncate">{file.name}</span>
              <span className="shrink-0 text-muted-foreground">
                {formatBytes(file.size)}
              </span>
            </div>
          )}
        </div>

        <div className="space-y-2.5">
          <label className="block">
            <span className="text-[11px] font-medium text-muted-foreground">
              Bank
            </span>
            <select
              value={bankName}
              onChange={(event) => onBankChange(event.target.value)}
              className="mt-1 min-h-10 w-full rounded-md border border-border bg-background px-2.5 py-2 text-xs text-card-foreground focus:border-primary focus:outline-none"
            >
              {BANKS.map((bank) => (
                <option key={bank} value={bank}>
                  {bank}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="text-[11px] font-medium text-muted-foreground">
              PDF password (optional)
            </span>
            <input
              type="password"
              value={password}
              onChange={(event) => onPasswordChange(event.target.value)}
              placeholder="Statement password"
              autoComplete="new-password"
              className="mt-1 min-h-10 w-full rounded-md border border-border bg-background px-2.5 py-2 text-xs text-card-foreground focus:border-primary focus:outline-none"
            />
          </label>

          <p className="flex items-start gap-1.5 rounded-md bg-muted/60 px-2 py-1.5 text-[11px] leading-snug text-muted-foreground">
            <FiInfo size={12} className="mt-0.5 shrink-0 text-primary" />
            {bankPasswordHint(bankName)}
          </p>

          <label className="flex items-start gap-2 text-[11px] text-muted-foreground">
            <input
              type="checkbox"
              checked={rememberPassword}
              onChange={(event) => onRememberChange(event.target.checked)}
              className="mt-0.5 h-3.5 w-3.5 accent-[var(--primary)]"
            />
            Remember password in the encrypted vault (AES-256)
          </label>

          {savedForBank && (
            <label className="flex items-start gap-2 text-[11px] text-muted-foreground">
              <input
                type="checkbox"
                checked={useSavedPassword}
                onChange={(event) => onUseSavedChange(event.target.checked)}
                className="mt-0.5 h-3.5 w-3.5 accent-[var(--primary)]"
              />
              Use the saved password for {bankName}
            </label>
          )}

          <button
            type="button"
            onClick={() => setShowPatterns((current) => !current)}
            className="inline-flex min-h-9 items-center gap-1 text-[11px] font-medium text-primary hover:underline"
          >
            <FiChevronDown
              size={12}
              className={showPatterns ? "rotate-180 transition" : "transition"}
            />
            Try common password patterns automatically
          </button>

          {showPatterns && (
            <div className="grid gap-2 rounded-md border border-border bg-muted/30 p-2 sm:grid-cols-3">
              <label className="block">
                <span className="text-[10px] font-medium text-muted-foreground">
                  First name
                </span>
                <input
                  value={profile.firstName}
                  onChange={(event) =>
                    onProfileChange("firstName", event.target.value)
                  }
                  placeholder="Rahul"
                  className="mt-0.5 min-h-9 w-full rounded border border-border bg-background px-2 py-1 text-[11px] text-card-foreground focus:border-primary focus:outline-none"
                />
              </label>
              <label className="block">
                <span className="text-[10px] font-medium text-muted-foreground">
                  Date of birth
                </span>
                <input
                  value={profile.dob}
                  onChange={(event) => onProfileChange("dob", event.target.value)}
                  placeholder="DD/MM/YYYY"
                  className="mt-0.5 min-h-9 w-full rounded border border-border bg-background px-2 py-1 text-[11px] text-card-foreground focus:border-primary focus:outline-none"
                />
              </label>
              <label className="block">
                <span className="text-[10px] font-medium text-muted-foreground">
                  Last 4 of account / mobile
                </span>
                <input
                  value={profile.last4AccountOrMobile}
                  onChange={(event) =>
                    onProfileChange("last4AccountOrMobile", event.target.value)
                  }
                  placeholder="9876"
                  inputMode="numeric"
                  className="mt-0.5 min-h-9 w-full rounded border border-border bg-background px-2 py-1 text-[11px] text-card-foreground focus:border-primary focus:outline-none"
                />
              </label>
            </div>
          )}

          <button
            type="button"
            onClick={onParse}
            disabled={!file || busy}
            className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-md bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50"
          >
            {busy ? (
              "Parsing statement…"
            ) : (
              <>
                <FiCheckCircle size={13} />
                Parse statement
              </>
            )}
          </button>

          {file && file.size > MAX_STATEMENT_BYTES && (
            <p className="text-[11px] font-medium text-destructive">
              This file is larger than the 5 MB limit.
            </p>
          )}
        </div>
      </div>
    </section>
  );
};

export default UploadCard;
