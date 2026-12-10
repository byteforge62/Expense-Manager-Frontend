import { useEffect, useState } from "react";

import { useAppDispatch, useAppSelector } from "../../../store/hooks";
import {
  fetchExpenses,
} from "../../../store/slices/expensesSlice";
import { fetchIncomes } from "../../../store/slices/incomeSlice";
import {
  fetchCategories,
  selectAllCategories,
} from "../../../store/slices/categorySlice";

import UploadCard from "./UploadCard";
import PreviewTable from "./PreviewTable";
import {
  CONFIRM_BATCH_SIZE,
  MAX_STATEMENT_BYTES,
  confirmStatementRows,
  fetchVault,
  parseStatementFile,
  removeVaultPassword,
  statementErrorCode,
  statementErrorMessage,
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

export const ImportStatement = () => {
  const dispatch = useAppDispatch();
  const userId = useAppSelector((state) => state.auth?.user?._id);
  const categories = useAppSelector(selectAllCategories);

  const [bankName, setBankName] = useState("Bank of Baroda");
  const [file, setFile] = useState(null);
  const [password, setPassword] = useState("");
  const [rememberPassword, setRememberPassword] = useState(true);
  const [useSavedPassword, setUseSavedPassword] = useState(false);
  const [vault, setVault] = useState({
    hasSavedPassword: false,
    bankName,
    updatedAt: null,
  });

  const [rows, setRows] = useState([]);
  const [summary, setSummary] = useState(null);
  const [result, setResult] = useState(null);
  const [notice, setNotice] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    dispatch(fetchCategories());
  }, [dispatch]);

  useEffect(() => {
    let active = true;

    fetchVault(bankName)
      .then((response) => {
        if (active) {
          setVault(
            response?.data?.data || {
              hasSavedPassword: false,
              bankName,
              updatedAt: null,
            },
          );
        }
      })
      .catch(() => {
        if (active) {
          setVault({ hasSavedPassword: false, bankName, updatedAt: null });
        }
      });

    return () => {
      active = false;
    };
  }, [bankName]);

  const resetPreview = () => {
    setRows([]);
    setSummary(null);
  };

  const handleParse = async () => {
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

    setBusy(true);
    setNotice(null);
    setResult(null);

    const formData = new FormData();
    formData.append("file", file);
    formData.append("bankName", bankName);

    if (password) formData.append("password", password);
    if (useSavedPassword) formData.append("useSavedPassword", "true");
    if (rememberPassword && password) formData.append("savePassword", "true");

    try {
      const response = await parseStatementFile(formData, file.size);
      const data = response?.data?.data;

      const mapped = (data?.transactions || []).map((row) => ({
        ...row,
        category: row.suggestedCategory,
        selected: !row.isDuplicate,
      }));

      setRows(mapped);
      setSummary(data?.summary || null);
      setResult(null);

      if (data?.vaultUpdated) {
        setVault({
          hasSavedPassword: true,
          bankName: data.bankName,
          updatedAt: new Date().toISOString(),
        });
        setPassword("");
      }

      if (mapped.length === 0) {
        setNotice({
          tone: "error",
          text: "No transactions were found in this statement.",
        });
      }
    } catch (error) {
      const code = statementErrorCode(error);

      setNotice({
        tone: "error",
        text: statementErrorMessage(error),
      });

      if (code === "PDF_PASSWORD_REQUIRED") {
        setPassword("");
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

    try {
      for (const batch of chunk(selected, CONFIRM_BATCH_SIZE)) {
        const response = await confirmStatementRows({
          bankName,
          fileName: file?.name,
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
        totals.imported += data?.imported || 0;
        totals.duplicates += data?.duplicates || 0;
        totals.failed += data?.failed || 0;
      }

      setResult(totals);
      resetPreview();
      setFile(null);
      setPassword("");

      dispatch(fetchExpenses({}));
      dispatch(fetchIncomes(userId));
      dispatch(fetchCategories());

      setNotice({
        tone: totals.failed > 0 ? "warning" : "success",
        text: `${totals.imported} transactions imported. ${totals.duplicates} duplicates skipped. ${totals.failed} rows could not be saved.`,
      });
    } catch (error) {
      setNotice({ tone: "error", text: statementErrorMessage(error) });
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteVault = async () => {
    try {
      await removeVaultPassword(bankName);
      setVault({ hasSavedPassword: false, bankName, updatedAt: null });
      setUseSavedPassword(false);
      setNotice({
        tone: "success",
        text: `The saved password for ${bankName} was deleted.`,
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
      <header className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h1 className="font-[var(--font-display)] text-lg font-semibold tracking-tight">
            Import statement
          </h1>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Upload a bank statement, review the parsed rows, then add the ones
            you want to FinTrack.
          </p>
        </div>

        {result && (
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-[11px] font-medium text-emerald-700">
            Last import: {result.imported} saved • {result.duplicates} duplicates
            • {result.failed} failed
          </div>
        )}
      </header>

      {notice && (
        <div
          role="status"
          className={`rounded-lg border px-3 py-2 text-xs ${
            notice.tone === "error"
              ? "border-destructive/30 bg-destructive/5 text-destructive"
              : notice.tone === "warning"
                ? "border-amber-200 bg-amber-50 text-amber-700"
                : "border-emerald-200 bg-emerald-50 text-emerald-700"
          }`}
        >
          {notice.text}
        </div>
      )}

      <UploadCard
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
        }}
        password={password}
        onPasswordChange={setPassword}
        rememberPassword={rememberPassword}
        onRememberChange={setRememberPassword}
        useSavedPassword={useSavedPassword}
        onUseSavedChange={setUseSavedPassword}
        vault={vault}
        onDeleteVault={handleDeleteVault}
        onParse={handleParse}
        busy={busy}
      />

      {rows.length > 0 && (
        <PreviewTable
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
    </div>
  );
};

export default ImportStatement;
