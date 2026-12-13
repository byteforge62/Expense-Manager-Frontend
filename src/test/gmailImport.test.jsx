import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, test, vi } from "vitest";

vi.mock("../components/user/bank-statements/gmailImportApi", () => ({
  getGmailStatus: vi.fn(),
  getGmailAuthUrl: vi.fn(),
  listStatementMails: vi.fn(),
  importMailAttachment: vi.fn(),
  disconnectGmail: vi.fn(),
  mailImportCode: (error) => error?.response?.data?.code || "",
  mailImportMessage: (error) =>
    error?.response?.data?.message || "The mail could not be read.",
  isGmailPasswordError: (error) =>
    error?.response?.data?.code === "PDF_PASSWORD_REQUIRED",
}));

import {
  disconnectGmail,
  getGmailAuthUrl,
  getGmailStatus,
  importMailAttachment,
  listStatementMails,
} from "../components/user/bank-statements/gmailImportApi";
import { GmailImportCard } from "../components/user/bank-statements/GmailImportCard";

const mail = {
  messageId: "msg-1",
  subject: "Your account statement",
  fromName: "Bank of Baroda",
  fromEmail: "alerts@bob.example",
  date: "2025-04-02T10:00:00.000Z",
  attachments: [
    { attachmentId: "att-1", fileName: "april.pdf", size: 2048 },
  ],
};

const renderCard = (props = {}) =>
  render(
    <GmailImportCard
      bankName="Bank of Baroda"
      password=""
      onPreview={vi.fn()}
      onNavigate={vi.fn()}
      {...props}
    />,
  );

describe("GmailImportCard", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test("offers the sign-in when the mailbox is not linked", async () => {
    getGmailStatus.mockResolvedValue({
      data: { data: { provider: "gmail", configured: true, connected: false } },
    });
    getGmailAuthUrl.mockResolvedValue({
      data: { data: { url: "https://accounts.google.com/o/oauth2/v2/auth?x=1" } },
    });

    const onNavigate = vi.fn();

    renderCard({ onNavigate });

    const button = await screen.findByRole("button", { name: /Connect Gmail/i });

    fireEvent.click(button);

    await waitFor(() => expect(onNavigate).toHaveBeenCalledWith(
      "https://accounts.google.com/o/oauth2/v2/auth?x=1",
    ));
  });

  test("tells the page when a mailbox is linked", async () => {
    getGmailStatus.mockResolvedValue({
      data: {
        data: {
          provider: "gmail",
          configured: true,
          connected: true,
          email: "me@mail.com",
        },
      },
    });

    const onStatusChange = vi.fn();

    renderCard({ onStatusChange });

    await waitFor(() =>
      expect(onStatusChange).toHaveBeenCalledWith(
        expect.objectContaining({ connected: true, email: "me@mail.com" }),
        false,
      ),
    );
  });

  test("reports a failed status check with the reason", async () => {
    getGmailStatus.mockRejectedValueOnce({
      response: { data: { message: "The mail service is down." } },
    });

    const onStatusChange = vi.fn();

    renderCard({ onStatusChange });

    await waitFor(() =>
      expect(onStatusChange).toHaveBeenCalledWith(null, true),
    );

    const note = await screen.findByText(/Could not check the Gmail status/);

    expect(note).toHaveTextContent(/The mail service is down\./);
  });

  test("retries a failed status check from the card", async () => {
    getGmailStatus
      .mockRejectedValueOnce({
        response: { data: { message: "The mail service is down." } },
      })
      .mockResolvedValueOnce({
        data: {
          data: {
            provider: "gmail",
            configured: true,
            connected: true,
            email: "me@mail.com",
          },
        },
      });

    renderCard();

    expect(
      await screen.findByText(/Could not check the Gmail status/),
    ).toBeInTheDocument();

    fireEvent.click(
      await screen.findByRole("button", { name: /try the status check again/i }),
    );

    expect(
      await screen.findByRole("button", { name: /check statement mails/i }),
    ).toBeInTheDocument();
    expect(screen.queryByText(/Could not check the Gmail status/)).toBeNull();
  });

  test("hides the sign-in when the server has no Google keys", async () => {
    getGmailStatus.mockResolvedValue({
      data: { data: { provider: "gmail", configured: false, connected: false } },
    });

    renderCard();

    expect(
      await screen.findByText(/not set up on this server yet/i),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Connect Gmail/i })).toBeDisabled();
  });

  test("lists statement mails and parses the chosen PDF", async () => {
    getGmailStatus.mockResolvedValue({
      data: {
        data: {
          provider: "gmail",
          configured: true,
          connected: true,
          email: "me@mail.com",
        },
      },
    });
    listStatementMails.mockResolvedValue({
      data: { data: { days: 30, mailbox: "me@mail.com", scanned: 3, mails: [mail] } },
    });

    const previewPayload = {
      source: "gmail",
      transactions: [{ index: 0, amount: 450, type: "DEBIT" }],
      summary: { rowCount: 1, newCount: 1, duplicateCount: 0 },
    };
    importMailAttachment.mockResolvedValue({ data: { data: previewPayload } });

    const onPreview = vi.fn();

    renderCard({ onPreview });

    fireEvent.click(
      await screen.findByRole("button", { name: /Check statement mails/i }),
    );

    expect(await screen.findByText("Your account statement")).toBeInTheDocument();
    expect(screen.getByText(/2 KB/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /april\.pdf/i }));

    await waitFor(() =>
      expect(onPreview).toHaveBeenCalledWith(
        previewPayload,
        expect.objectContaining({
          messageId: "msg-1",
          attachmentId: "att-1",
          fileName: "april.pdf",
          rowCount: 1,
        }),
      ),
    );
    expect(importMailAttachment).toHaveBeenCalledWith({
      messageId: "msg-1",
      attachmentId: "att-1",
      bankName: "Bank of Baroda",
    });
    expect(await screen.findByText(/1 rows/i)).toBeInTheDocument();
  });

  test("offers Connect Gmail again when Google ends the grant", async () => {
    getGmailStatus
      .mockResolvedValueOnce({
        data: { data: { configured: true, connected: true, email: "me@mail.com" } },
      })
      .mockResolvedValueOnce({
        data: { data: { configured: true, connected: false, email: "" } },
      });
    listStatementMails.mockRejectedValue({
      response: {
        status: 409,
        data: {
          code: "GMAIL_RECONNECT_REQUIRED",
          message: "Google no longer allows access to this mailbox.",
        },
      },
    });

    renderCard();

    fireEvent.click(
      await screen.findByRole("button", { name: /Check statement mails/i }),
    );

    expect(
      await screen.findByRole("button", { name: /Connect Gmail/i }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /Check statement mails/i }),
    ).not.toBeInTheDocument();
  });

  test("says the access at Google is removed on disconnect", async () => {
    getGmailStatus.mockResolvedValue({
      data: { data: { configured: true, connected: true, email: "me@mail.com" } },
    });
    disconnectGmail.mockResolvedValue({
      data: { data: { disconnected: true, revoked: true } },
    });

    renderCard();

    fireEvent.click(await screen.findByRole("button", { name: /Disconnect/i }));

    expect(disconnectGmail).toHaveBeenCalled();
    expect(
      await screen.findByText(/removed its access at Google/i),
    ).toBeInTheDocument();
  });

  test("marks an attachment that was already imported", async () => {
    getGmailStatus.mockResolvedValue({
      data: { data: { configured: true, connected: true, email: "me@mail.com" } },
    });
    listStatementMails.mockResolvedValue({
      data: {
        data: {
          scanned: 1,
          mails: [
            {
              ...mail,
              attachments: [
                { ...mail.attachments[0], imported: true, importedAt: "2026-12-12T10:00:00.000Z" },
              ],
            },
          ],
        },
      },
    });

    renderCard();

    fireEvent.click(
      await screen.findByRole("button", { name: /Check statement mails/i }),
    );

    expect(await screen.findByText("Imported")).toBeInTheDocument();
  });

  test("marks an attachment saved in this visit", async () => {
    getGmailStatus.mockResolvedValue({
      data: { data: { configured: true, connected: true, email: "me@mail.com" } },
    });
    listStatementMails.mockResolvedValue({
      data: { data: { scanned: 1, mails: [mail] } },
    });

    renderCard({ importedKeys: ["msg-1:att-1"] });

    fireEvent.click(
      await screen.findByRole("button", { name: /Check statement mails/i }),
    );

    expect(await screen.findByText("Imported")).toBeInTheDocument();
  });

  test("explains a locked PDF from the mail", async () => {
    getGmailStatus.mockResolvedValue({
      data: { data: { configured: true, connected: true, email: "me@mail.com" } },
    });
    listStatementMails.mockResolvedValue({
      data: { data: { scanned: 1, mails: [mail] } },
    });
    importMailAttachment.mockRejectedValue({
      response: {
        status: 422,
        data: {
          code: "PDF_PASSWORD_REQUIRED",
          message: "This PDF is password protected.",
          commonPatternHint: "BoB uses the first 4 letters of your name.",
        },
      },
    });

    renderCard();

    fireEvent.click(
      await screen.findByRole("button", { name: /Check statement mails/i }),
    );
    fireEvent.click(await screen.findByRole("button", { name: /april\.pdf/i }));

    const notice = await screen.findByRole("status");

    await waitFor(() =>
      expect(notice).toHaveTextContent(/first 4 letters of your name/i),
    );
  });
});
