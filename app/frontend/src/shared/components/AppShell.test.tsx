import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";

import { AppShell } from "./AppShell";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

vi.mock("@/shared/i18n/components/LanguageSelect", () => ({
  LanguageSelect: () => <span>Language selector</span>,
}));

vi.mock("@/shared/theme-system/components/ThemeSelect", () => ({
  ThemeSelect: () => <span>Theme selector</span>,
}));

vi.mock("./AppFooter", () => ({
  AppFooter: () => <footer>App footer</footer>,
}));

function renderShell(initialEntry: string) {
  render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <Routes>
        <Route element={<AppShell />}>
          <Route path="/home" element={<p>Home content</p>} />
          <Route path="/foods" element={<p>Foods content</p>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
}

describe("AppShell", () => {
  it("renders the home route and shared navigation without a redundant back link", () => {
    renderShell("/home");

    expect(screen.getByRole("navigation", { name: "app.main_navigation" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "app.name" })).toHaveAttribute("href", "/home");
    expect(screen.getByRole("link", { name: "navigation.settings" })).toHaveAttribute(
      "href",
      "/settings",
    );
    expect(screen.queryByRole("link", { name: "navigation.back_home" })).not.toBeInTheDocument();
    expect(screen.getByText("Home content")).toBeInTheDocument();
    expect(screen.getByText("Language selector")).toBeInTheDocument();
    expect(screen.getByText("Theme selector")).toBeInTheDocument();
    expect(screen.getByText("App footer")).toBeInTheDocument();
  });

  it("shows a back link on other routes and navigates to home", async () => {
    const user = userEvent.setup();
    renderShell("/foods");

    expect(screen.getByText("Foods content")).toBeInTheDocument();
    const backHome = screen.getByRole("link", { name: "navigation.back_home" });
    expect(backHome).toHaveAttribute("href", "/home");

    await user.click(backHome);

    expect(screen.getByText("Home content")).toBeInTheDocument();
    expect(screen.queryByText("Foods content")).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "navigation.back_home" })).not.toBeInTheDocument();
  });
});
