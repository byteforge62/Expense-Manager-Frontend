import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import { configureStore } from "@reduxjs/toolkit";

vi.mock("../components/utils/notificationApi", () => ({
  notificationApi: {
    list: vi.fn(() => Promise.resolve({ data: { data: [] } })),
    unreadCount: vi.fn(() => Promise.resolve({ data: { data: { count: 0 } } })),
    markRead: vi.fn(() => Promise.resolve({})),
    markAllRead: vi.fn(() => Promise.resolve({})),
    remove: vi.fn(() => Promise.resolve({})),
    realtimeToken: vi.fn(() => Promise.resolve({ data: { data: { token: "t" } } })),
  },
}));

vi.mock("../hooks/useRealtimeNotifications", () => ({
  useRealtimeNotifications: () => {},
}));

import notificationReducer from "../store/slices/notificationSlice";
import { NotificationBell } from "../components/common/NotificationBell";

const renderBell = () => {
  const store = configureStore({
    reducer: { notifications: notificationReducer },
  });

  return render(
    <Provider store={store}>
      <MemoryRouter>
        <NotificationBell />
      </MemoryRouter>
    </Provider>,
  );
};

describe("NotificationBell", () => {
  it("renders the bell and opens the empty state", async () => {
    renderBell();

    const trigger = screen.getByRole("button", { name: /notifications/i });
    fireEvent.click(trigger);

    expect(await screen.findByText("All caught up")).toBeInTheDocument();
    expect(screen.getByText("No new alerts")).toBeInTheDocument();
    expect(screen.getByText("Mark all read")).toBeInTheDocument();
  });

  it("shows the filter tabs", async () => {
    renderBell();

    fireEvent.click(screen.getByRole("button", { name: /notifications/i }));

    expect(await screen.findByRole("tab", { name: "All" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Unread" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Alerts" })).toBeInTheDocument();
  });
});
