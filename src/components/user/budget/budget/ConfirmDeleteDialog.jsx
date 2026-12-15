import MuiDialog from "@mui/material/Dialog";
import DialogContent from "@mui/material/DialogContent";
import CircularProgress from "@mui/material/CircularProgress";
import { FiTrash2 } from "react-icons/fi";

const ConfirmDeleteDialog = ({
  open,
  budget,
  isDeleting,
  onConfirm,
  onCancel,
  onClose,
}) => (
  <MuiDialog
    open={open}
    onClose={onClose}
    maxWidth="xs"
    fullWidth
    PaperProps={{
      sx: {
        borderRadius: "14px",
        bgcolor: "background.paper",
        backgroundImage: "none",
        border: 1,
        borderColor: "divider",
        boxShadow: 24,
      },
    }}
  >
    <DialogContent sx={{ p: 4, textAlign: "center" }}>
      <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-[14px] border border-[color-mix(in_srgb,var(--negative)_24%,transparent)] bg-[color-mix(in_srgb,var(--negative)_10%,transparent)] text-[var(--negative)]">
        <FiTrash2 size={22} />
      </div>
      <h3 className="mb-2 font-[var(--font-display)] text-lg font-bold text-[var(--text-primary)]">
        Delete Budget?
      </h3>
      <p className="mb-6 text-xs leading-relaxed text-[var(--text-secondary)]">
        Permanently remove the budget for{" "}
        <span className="font-semibold text-[var(--text-primary)]">
          {budget &&
            (typeof budget.categoryID === "object"
              ? budget.categoryID?.name
              : budget.description || "this category")}
        </span>
        ?
      </p>
      <div className="flex flex-col gap-2">
        <button
          onClick={onConfirm}
          disabled={isDeleting}
          className="flex w-full items-center justify-center gap-2 rounded-[10px] bg-[var(--negative)] py-3 text-xs font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isDeleting ? (
            <>
              <CircularProgress size={14} sx={{ color: "white" }} />{" "}
              DELETING...
            </>
          ) : (
            "YES, DELETE"
          )}
        </button>
        <button
          onClick={onCancel}
          className="w-full rounded-[10px] border border-[var(--border)] bg-[var(--surface-primary)] py-3 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--surface-secondary)]"
        >
          CANCEL
        </button>
      </div>
    </DialogContent>
  </MuiDialog>
);

export default ConfirmDeleteDialog;
