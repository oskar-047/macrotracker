import { act, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { SWRConfig } from "swr";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { getCurrentUser } from "@/features/auth/api/auth.api";

import { deleteCurrentUser, getOAuthAccounts } from "../api/settings.api";
import { DeleteAccountPage } from "./DeleteAccountPage";
import { SettingsPage } from "./SettingsPage";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { language: "en", resolvedLanguage: "en" },
  }),
}));
vi.mock("@/features/auth/api/auth.api", () => ({
  getCurrentUser: vi.fn(),
  revokeCurrentSession: vi.fn(),
}));
vi.mock("../api/settings.api", () => ({
  deleteCurrentUser: vi.fn(),
  getOAuthAccounts: vi.fn(),
  patchCurrentUser: vi.fn(),
  deleteOAuthAccount: vi.fn(),
  revokeAllSessions: vi.fn(),
}));

function renderAccountPages(initialEntry = "/settings/delete-account") {
  render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <SWRConfig
        value={{
          provider: () => new Map(),
          shouldRetryOnError: false,
          revalidateOnFocus: false,
          revalidateOnReconnect: false,
        }}
      >
        <Routes>
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/settings/delete-account" element={<DeleteAccountPage />} />
          <Route path="/login" element={<h1>Login page</h1>} />
        </Routes>
      </SWRConfig>
    </MemoryRouter>,
  );
}

async function confirmDeletion(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole("button", { name: "delete_account.submit" }));
  await user.click(
    within(screen.getByRole("dialog")).getByRole("button", { name: "actions.delete" }),
  );
}

beforeEach(() => {
  vi.mocked(deleteCurrentUser).mockReset();
  vi.mocked(deleteCurrentUser).mockResolvedValue(undefined);
  vi.mocked(getCurrentUser).mockReset();
  vi.mocked(getCurrentUser).mockResolvedValue({
    id: 1,
    name: "Alex",
    kcal_objective: "2000",
    protein_objective: "120",
    carbs_objective: "245",
    fat_objective: "60",
    default_foods_imported: false,
  });
  vi.mocked(getOAuthAccounts).mockReset();
  vi.mocked(getOAuthAccounts).mockResolvedValue({ items: [] });
});

describe("account deletion pages", () => {
  it("opens the deletion page from Settings without deleting the account", async () => {
    const user = userEvent.setup();
    renderAccountPages("/settings");
    const deleteButton = screen.getByRole("button", { name: "delete_account.submit" });
    await waitFor(() => expect(deleteButton).toBeEnabled());

    await user.click(deleteButton);

    expect(screen.getByText("delete_account.warning")).toBeInTheDocument();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(deleteCurrentUser).not.toHaveBeenCalled();
  });

  it("opens the confirmation and cancels without deleting", async () => {
    const user = userEvent.setup();
    renderAccountPages();

    await user.click(screen.getByRole("button", { name: "delete_account.submit" }));

    const dialog = screen.getByRole("dialog", { name: "delete_confirmation.title" });
    expect(dialog).toHaveAccessibleDescription("delete_account.confirmation");
    expect(deleteCurrentUser).not.toHaveBeenCalled();

    await user.click(within(dialog).getByRole("button", { name: "actions.cancel" }));

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(deleteCurrentUser).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "delete_account.submit" })).toBeEnabled();
  });

  it("deletes only after confirmation and redirects to login", async () => {
    const user = userEvent.setup();
    renderAccountPages();

    await confirmDeletion(user);

    expect(await screen.findByRole("heading", { name: "Login page" })).toBeInTheDocument();
    expect(deleteCurrentUser).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("disables deletion during the request and prevents another confirmation", async () => {
    let resolveRequest!: () => void;
    vi.mocked(deleteCurrentUser).mockReturnValue(
      new Promise<void>((resolve) => {
        resolveRequest = resolve;
      }),
    );
    const user = userEvent.setup();
    renderAccountPages();

    await confirmDeletion(user);

    const pendingButton = screen.getByRole("button", { name: "delete_account.deleting" });
    expect(pendingButton).toBeDisabled();
    expect(screen.queryByRole("heading", { name: "Login page" })).not.toBeInTheDocument();
    await user.click(pendingButton);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(deleteCurrentUser).toHaveBeenCalledTimes(1);

    await act(async () => resolveRequest());
    expect(await screen.findByRole("heading", { name: "Login page" })).toBeInTheDocument();
  });

  it("shows deletion errors, stays on the page, and allows retrying", async () => {
    vi.mocked(deleteCurrentUser).mockRejectedValueOnce(new Error("Account deletion failed"));
    const user = userEvent.setup();
    renderAccountPages();

    await confirmDeletion(user);

    expect(await screen.findByRole("alert")).toHaveTextContent("Account deletion failed");
    expect(screen.queryByRole("heading", { name: "Login page" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "delete_account.submit" })).toBeEnabled();

    await confirmDeletion(user);

    expect(await screen.findByRole("heading", { name: "Login page" })).toBeInTheDocument();
    expect(deleteCurrentUser).toHaveBeenCalledTimes(2);
  });

  it("returns to Settings without deleting", async () => {
    const user = userEvent.setup();
    renderAccountPages();

    await user.click(screen.getByRole("link", { name: "delete_account.back" }));

    expect(screen.getByRole("heading", { name: "page.title" })).toBeInTheDocument();
    expect(deleteCurrentUser).not.toHaveBeenCalled();
  });
});
