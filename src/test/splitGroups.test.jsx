import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, test, vi } from "vitest";
import { configureStore } from "@reduxjs/toolkit";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";

const { list, detail, addExpense, settle } = vi.hoisted(() => ({
  list: vi.fn(),
  detail: vi.fn(),
  addExpense: vi.fn(),
  settle: vi.fn(),
}));

vi.mock("../components/user/split-groups/splitGroupApi", () => ({
  splitGroupApi: {
    list,
    detail,
    addExpense,
    settle,
    create: vi.fn(),
    join: vi.fn(),
    deleteExpense: vi.fn(),
  },
  default: {},
}));

vi.mock("../utils/notify", () => ({
  notify: {
    success: vi.fn(),
    error: vi.fn(),
    info: vi.fn(),
    apiError: vi.fn(),
  },
}));

import authReducer from "../store/slices/authSlice";
import { SplitGroupsPage } from "../components/user/split-groups/SplitGroupsPage";
import { AddSplitExpenseDialog } from "../components/user/split-groups/AddSplitExpenseDialog";

const group = {
  _id: "g1",
  name: "Goa Trip",
  memberCount: 2,
  inviteCode: "ABCD2345",
  myBalance: -150,
};

const members = [
  { userId: "u1", name: "Ada", email: "ada@mail.com" },
  { userId: "u2", name: "Rahul", email: "rahul@mail.com" },
];

const detailPayload = {
  group: { ...group, members },
  expenses: [
    {
      _id: "e1",
      title: "Dinner",
      category: "Food",
      totalAmount: 300,
      paidBy: "u1",
      date: new Date().toISOString(),
    },
  ],
  settlements: [],
  settlementPlan: [
    { fromUser: "u2", toUser: "u1", fromName: "Rahul", toName: "Ada", amount: 150 },
  ],
  myBalance: -150,
};

const makeStore = () => {
  const auth = authReducer(undefined, { type: "@@init" });

  return configureStore({
    reducer: { auth: authReducer },
    preloadedState: { auth: { ...auth, user: { _id: "u2", name: "Rahul" } } },
  });
};

const renderPage = () =>
  render(
    <Provider store={makeStore()}>
      <MemoryRouter>
        <SplitGroupsPage />
      </MemoryRouter>
    </Provider>,
  );

describe("SplitGroupsPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    list.mockResolvedValue({ data: { data: [group] } });
    detail.mockResolvedValue({ data: { data: detailPayload } });
  });

  test("shows the owed and owe summary and the group list", async () => {
    renderPage();

    expect(await screen.findByText("Goa Trip")).toBeInTheDocument();
    expect(screen.getByText("YOU ARE OWED")).toBeInTheDocument();
    expect(screen.getByText("YOU OWE")).toBeInTheDocument();
    expect(screen.getByText("₹150")).toBeInTheDocument();
    expect(screen.getByText(/2 members/)).toBeInTheDocument();
  });

  test("opens a group and shows the simplified settlement plan", async () => {
    renderPage();

    fireEvent.click(await screen.findByText("Goa Trip"));

    expect(await screen.findByText("Simplified settlement plan")).toBeInTheDocument();
    expect(screen.getByText("Rahul")).toBeInTheDocument();
    expect(screen.getByText("Ada")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Settle up" })).toBeInTheDocument();
    expect(screen.getByText("Dinner")).toBeInTheDocument();
    expect(screen.getByText(/You owe/)).toBeInTheDocument();
  });
});

describe("AddSplitExpenseDialog", () => {
  test("divides an equal split and offers the personal-expense mirror", async () => {
    render(
      <AddSplitExpenseDialog
        open
        members={members}
        currentUserId="u2"
        onClose={vi.fn()}
        onSubmit={vi.fn()}
      />,
    );

    fireEvent.change(screen.getByLabelText("Amount (₹)"), {
      target: { value: "300" },
    });

    await waitFor(() => expect(screen.getByText("Split adds up exactly.")).toBeInTheDocument());
    expect(screen.getAllByText("₹150")).toHaveLength(2);
    expect(
      screen.getByLabelText(/Also log my share in my Personal Expenses/i),
    ).toBeInTheDocument();
  });

  test("blocks a submission without a title", async () => {
    const onSubmit = vi.fn();

    render(
      <AddSplitExpenseDialog
        open
        members={members}
        currentUserId="u2"
        onClose={vi.fn()}
        onSubmit={onSubmit}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Add expense" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Give the bill a title.");
    expect(onSubmit).not.toHaveBeenCalled();
  });
});
