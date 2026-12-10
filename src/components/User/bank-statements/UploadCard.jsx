import { useRef } from "react";
import {
  FiCheckCircle,
  FiFileText,
  FiLock,
  FiTrash2,
  FiUploadCloud,
} from "react-icons/fi";

import { BANKS, MAX_STATEMENT_BYTES } from "./statementApi";

// Upload card: bank, file, optional PDF password and the encrypted vault.

const formatBytes = (bytes) => {
  if (!bytes) return "0 KB";
  return `${Math.round(bytes / 1024)} KB`;
};

export const UploadCard = ({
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
  vault,
  onDeleteVault,
  onParse,
  busy,
}) => {
  const inputRef = useRef(null);

  const pickFile = (nextFile) => {
    if (!nextFile) return;
    onFileChange(nextFile);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    pickFile(event.dataTransfer?.files?.[0]);
  };

  const savedLabel = vault?.hasSavedPassword
    ? `Saved password • ${vault.bankName}`
    : "No saved password";

  return (
    <section className="rounded-xl border border-border bg-card p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-card-foreground">
            Upload statement
          </h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            CSV or password-protected PDF, up to 5 MB. Bank of Baroda layouts
            are supported, plus standard Indian bank exports.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium ${
              vault?.hasSavedPassword
                ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                : "border-border bg-muted text-muted-foreground"
            }`}
          >
            <FiLock size={11} />
            {savedLabel}
          </span>
          {vault?.hasSavedPassword && (
            <button
              type="button"
              onClick={onDeleteVault}
              className="inline-flex items-center gap-1 rounded-full border border-border px-2.5 py-1 text-[11px] font-medium text-muted-foreground hover:border-destructive/40 hover:text-destructive"
            >
              <FiTrash2 size={11} />
              Delete vault password
            </button>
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
            className="mt-3 rounded-md border border-border bg-card px-3 py-1.5 text-xs font-semibold text-card-foreground hover:border-primary/40 hover:text-primary"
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
              className="mt-1 w-full rounded-md border border-border bg-background px-2.5 py-2 text-xs text-card-foreground focus:border-primary focus:outline-none"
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
              className="mt-1 w-full rounded-md border border-border bg-background px-2.5 py-2 text-xs text-card-foreground focus:border-primary focus:outline-none"
            />
          </label>

          <label className="flex items-start gap-2 text-[11px] text-muted-foreground">
            <input
              type="checkbox"
              checked={rememberPassword}
              onChange={(event) => onRememberChange(event.target.checked)}
              className="mt-0.5 h-3.5 w-3.5 accent-[var(--primary)]"
            />
            Remember password in the encrypted vault (AES-256)
          </label>

          {vault?.hasSavedPassword && (
            <label className="flex items-start gap-2 text-[11px] text-muted-foreground">
              <input
                type="checkbox"
                checked={useSavedPassword}
                onChange={(event) => onUseSavedChange(event.target.checked)}
                className="mt-0.5 h-3.5 w-3.5 accent-[var(--primary)]"
              />
              Use the saved password for this bank
            </label>
          )}

          <button
            type="button"
            onClick={onParse}
            disabled={!file || busy}
            className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50"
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
