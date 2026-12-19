import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { SWRConfig } from "swr";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { getCurrentUser } from "@/features/auth/api/auth.api";

import { deleteCurrentUser, exportCurrentUser, getOAuthAccounts } from "../api/settings.api";
import { DeleteAccountPage } from "./DeleteAccountPage";
import { ExportDataPage } from "./ExportDataPage";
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
  exportCurrentUser: vi.fn(),
  deleteCurrentUser: vi.fn(),
  getOAuthAccounts: vi.fn(),
  patchCurrentUser: vi.fn(),
  deleteOAuthAccount: vi.fn(),
  revokeAllSessions: vi.fn(),
}));

const createObjectURL = vi.fn(() => "blob:account-export");
const revokeObjectURL = vi.fn();

function renderAccountPages(initialEntry = "/settings/export-data") {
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
          <Route path="/settings/export-data" element={<ExportDataPage />} />
        </Routes>
      </SWRConfig>
    </MemoryRouter>,
  );
}

beforeEach(() => {
  vi.mocked(exportCurrentUser).mockReset();
  vi.mocked(exportCurrentUser).mockResolvedValue(
    new Blob(['{"schema_version":1}'], { type: "application/json" }),
  );
  vi.mocked(deleteCurrentUser).mockReset();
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
  createObjectURL.mockClear();
  revokeObjectURL.mockClear();
  vi.stubGlobal(
    "URL",
    class extends URL {
      static createObjectURL = createObjectURL;
      static revokeObjectURL = revokeObjectURL;
    },
  );
  vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("account data export pages", () => {
  it("opens the export page from Settings without requesting an export", async () => {
    const user = userEvent.setup();
    renderAccountPages("/settings");
    const exportButton = screen.getByRole("button", { name: "export_data.title" });
    await waitFor(() => expect(exportButton).toBeEnabled());

    await user.click(exportButton);

    expect(screen.getByRole("heading", { name: "export_data.title" })).toBeInTheDocument();
    expect(screen.getByText("export_data.data")).toBeInTheDocument();
    expect(exportCurrentUser).not.toHaveBeenCalled();
    expect(deleteCurrentUser).not.toHaveBeenCalled();
  });

  it("opens the export page from account deletion without exporting or deleting", async () => {
    const user = userEvent.setup();
    renderAccountPages("/settings/delete-account");

    await user.click(screen.getByRole("button", { name: "delete_account.export" }));

    expect(screen.getByRole("heading", { name: "export_data.title" })).toBeInTheDocument();
    expect(exportCurrentUser).not.toHaveBeenCalled();
    expect(deleteCurrentUser).not.toHaveBeenCalled();
  });

  it("disables downloading while pending and downloads only after the request succeeds", async () => {
    let resolveRequest!: (blob: Blob) => void;
    vi.mocked(exportCurrentUser).mockReturnValue(
      new Promise<Blob>((resolve) => {
        resolveRequest = resolve;
      }),
    );
    const user = userEvent.setup();
    renderAccountPages();
    expect(exportCurrentUser).not.toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: "export_data.submit" }));

    const pendingButton = screen.getByRole("button", { name: "export_data.exporting" });
    expect(pendingButton).toBeDisabled();
    expect(createObjectURL).not.toHaveBeenCalled();
    await user.click(pendingButton);
    expect(exportCurrentUser).toHaveBeenCalledOnce();

    const blob = new Blob(['{"schema_version":1}'], { type: "application/json" });
    await act(async () => resolveRequest(blob));

    expect(screen.getByRole("button", { name: "export_data.submit" })).toBeEnabled();
    expect(createObjectURL).toHaveBeenCalledWith(blob);
    expect(screen.getByRole("heading", { name: "export_data.title" })).toBeInTheDocument();
  });

  it("shows API errors and allows retrying the download", async () => {
    vi.mocked(exportCurrentUser).mockRejectedValueOnce(new Error("Export failed"));
    const user = userEvent.setup();
    renderAccountPages();

    await user.click(screen.getByRole("button", { name: "export_data.submit" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Export failed");
    expect(screen.getByRole("button", { name: "export_data.submit" })).toBeEnabled();
    expect(createObjectURL).not.toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: "export_data.submit" }));

    await waitFor(() => expect(createObjectURL).toHaveBeenCalledOnce());
    expect(exportCurrentUser).toHaveBeenCalledTimes(2);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("returns to Settings without exporting", async () => {
    const user = userEvent.setup();
    renderAccountPages();

    await user.click(screen.getByRole("link", { name: "export_data.back" }));

    expect(screen.getByRole("heading", { name: "page.title" })).toBeInTheDocument();
    expect(exportCurrentUser).not.toHaveBeenCalled();
  });
});
