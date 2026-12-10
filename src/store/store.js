import { configureStore } from "@reduxjs/toolkit";

// Domain specific slices
import authReducer from "./slices/authSlice";
import expensesReducer from "./slices/expensesSlice";
import transactionReducer from "./slices/transactionSlice";
import budgetReducer from "./slices/budgetSlice";
import incomeReducer from "./slices/incomeSlice";
import userReducer from "./slices/userSlice";
import categoryReducer from "./slices/categorySlice";
import logReducer from "./slices/logSlice";
import adminReportReducer from "./slices/adminReportSlice";
import demoReducer from "./slices/demoSlice";
import notificationReducer from "./slices/notificationSlice";

// Global UI state (loading, modals, etc.)
import uiReducer from "./slices/uiSlice";

// This is the "single source of truth" for the entire frontend
export const store = configureStore({
  reducer: {
    auth: authReducer,
    expenses: expensesReducer,
    transaction: transactionReducer,
    budget: budgetReducer,
    income: incomeReducer,
    user: userReducer,
    category: categoryReducer,
    log: logReducer,
    adminReport: adminReportReducer,
    demo: demoReducer,
    notifications: notificationReducer,
    ui: uiReducer,
  },
});

/** @typedef {ReturnType<typeof store.getState>} RootState */
/** @typedef {typeof store.dispatch} AppDispatch */
