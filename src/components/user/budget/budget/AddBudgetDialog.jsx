import MuiDialog from "@mui/material/Dialog";
import DialogContent from "@mui/material/DialogContent";
import IconButton from "@mui/material/IconButton";
import CircularProgress from "@mui/material/CircularProgress";
import {
  FiTarget,
  FiX,
  FiTag,
  FiDollarSign,
  FiAlignLeft,
  FiPlus,
} from "react-icons/fi";
import { Field } from "./budgetUi";
import { inputCls, selectCls } from "./budgetConfig";

const AddBudgetDialog = ({
  open,
  onClose,
  categories,
  form,
  onChange,
  onSubmit,
  isSubmitting,
}) => (
  <MuiDialog
    open={open}
    onClose={onClose}
    maxWidth="sm"
    fullWidth
    PaperProps={{
      sx: {
        borderRadius: "14px",
        bgcolor: "background.paper",
        backgroundImage: "none",
        border: 1,
        borderColor: "divider",
        boxShadow: 24,
        overflow: "hidden",
      },
    }}
  >
    <div className="flex items-center justify-between border-b border-[var(--border)] bg-[var(--surface-secondary)] px-6 py-4">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-[11px] border border-[color-mix(in_srgb,var(--primary)_22%,transparent)] bg-[color-mix(in_srgb,var(--primary)_10%,transparent)] text-[var(--primary)]">
          <FiTarget size={18} />
        </div>
        <div>
          <h2 className="font-[var(--font-display)] text-base font-bold text-[var(--text-primary)]">
            New Budget
          </h2>
          <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
            Set spending limits
          </p>
        </div>
      </div>
      <IconButton
        onClick={onClose}
        size="small"
        sx={{ color: "text.secondary", border: 1, borderColor: "divider", borderRadius: "8px" }}
      >
        <FiX size={18} />
      </IconButton>
    </div>
    <DialogContent sx={{ px: 3, py: 3 }}>
      <form onSubmit={onSubmit} className="space-y-4">
        <Field label="Category" icon={<FiTag size={16} />}>
          <select
            value={form.categoryID}
            onChange={(e) => onChange("categoryID", e.target.value)}
            className={selectCls}
            required
          >
            <option value="">Select category</option>
            {categories.map((cat) => (
              <option key={cat._id} value={cat._id}>
                {cat.name}
              </option>
            ))}
          </select>
        </Field>
        <Field
          label="Monthly Limit (INR)"
          icon={<FiDollarSign size={16} />}
        >
          <input
            type="number"
            placeholder="0.00"
            value={form.amount}
            onChange={(e) => onChange("amount", e.target.value)}
            className={inputCls}
            required
            min="0.01"
            step="0.01"
          />
        </Field>
        <Field
          label="Short Note (Optional)"
          icon={<FiAlignLeft size={16} />}
        >
          <input
            type="text"
            placeholder="e.g. For household items"
            value={form.description}
            onChange={(e) => onChange("description", e.target.value)}
            className={inputCls}
          />
        </Field>
        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-2 flex w-full items-center justify-center gap-2 rounded-[10px] bg-[var(--primary)] py-3 text-xs font-semibold text-[var(--primary-foreground)] transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSubmitting ? (
            <>
              <CircularProgress size={16} sx={{ color: "white" }} />{" "}
              ESTABLISHING...
            </>
          ) : (
            <>
              <FiPlus size={16} /> INITIALIZE BUDGET
            </>
          )}
        </button>
      </form>
    </DialogContent>
  </MuiDialog>
);

export default AddBudgetDialog;
