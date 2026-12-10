import { describe, expect, it } from "vitest";

import reducer, {
  markAllNotificationsRead,
  markNotificationRead,
  notificationReceived,
  removeNotification,
  setLiveConnected,
} from "../store/slices/notificationSlice";

const baseState = {
  items: [],
  unreadCount: 0,
  status: "idle",
  error: null,
  liveConnected: false,
  lastFetchedAt: null,
};

describe("notificationSlice", () => {
  it("prepends a live event and raises the badge", () => {
    const next = reducer(
      baseState,
      notificationReceived({
        notificationId: "n1",
        type: "budget.threshold_reached",
        category: "budget",
        title: "Budget 90%+ used",
        message: "You have used 92% of this budget.",
      }),
    );

    expect(next.items).toHaveLength(1);
    expect(next.items[0]._id).toBe("n1");
    expect(next.unreadCount).toBe(1);
  });

  it("ignores a duplicate live event", () => {
    const once = reducer(
      baseState,
      notificationReceived({ notificationId: "n1", title: "One" }),
    );
    const twice = reducer(
      once,
      notificationReceived({ notificationId: "n1", title: "One" }),
    );

    expect(twice.items).toHaveLength(1);
    expect(twice.unreadCount).toBe(1);
  });

  it("marks one notification as read and lowers the badge", () => {
    const state = {
      ...baseState,
      items: [{ _id: "n1", title: "One" }],
      unreadCount: 1,
    };

    const next = reducer(state, markNotificationRead.fulfilled("n1"));

    expect(next.items[0].readAt).toBeTruthy();
    expect(next.unreadCount).toBe(0);
  });

  it("marks every notification as read", () => {
    const state = {
      ...baseState,
      items: [{ _id: "n1" }, { _id: "n2" }],
      unreadCount: 2,
    };

    const next = reducer(state, markAllNotificationsRead.fulfilled(true));

    expect(next.items.every((item) => item.readAt)).toBe(true);
    expect(next.unreadCount).toBe(0);
  });

  it("removes a notification and keeps the badge correct", () => {
    const state = {
      ...baseState,
      items: [{ _id: "n1" }, { _id: "n2" }],
      unreadCount: 2,
    };

    const next = reducer(state, removeNotification.fulfilled("n1"));

    expect(next.items).toHaveLength(1);
    expect(next.unreadCount).toBe(1);
  });

  it("tracks the live connection flag", () => {
    expect(reducer(baseState, setLiveConnected(true)).liveConnected).toBe(true);
    expect(reducer(baseState, setLiveConnected(false)).liveConnected).toBe(false);
  });
});
