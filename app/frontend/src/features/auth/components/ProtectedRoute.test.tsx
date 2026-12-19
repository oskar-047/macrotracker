import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";

import { useCurrentUser } from "../hooks/useCurrentUser";
import { ProtectedRoute } from "./ProtectedRoute";

vi.mock("../hooks/useCurrentUser", () => ({
  useCurrentUser: vi.fn(),
}));

vi.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

function LoginDestination() {
  const location = useLocation();
  const returnTo = location.state?.returnTo;

  return (
    <>
      <p>Login page</p>
      <p>{returnTo}</p>
    </>
  );
}

function renderProtectedRoute(initialEntry = "/private") {
  render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <Routes>
        <Route element={<ProtectedRoute />}>
          <Route path="/private" element={<p>Private content</p>} />
        </Route>
        <Route path="/login" element={<LoginDestination />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe("ProtectedRoute", () => {
  it("shows the loading message while the session is being checked", () => {
    vi.mocked(useCurrentUser).mockReturnValue({
      currentUser: null,
      error: null,
      isLoading: true,
    });

    renderProtectedRoute();

    expect(screen.getByText("auth.checking_session")).toBeInTheDocument();
    expect(screen.queryByText("Private content")).not.toBeInTheDocument();
  });

  it("shows an alert when checking the session fails", () => {
    vi.mocked(useCurrentUser).mockReturnValue({
      currentUser: null,
      error: new Error("Session check failed"),
      isLoading: false,
    });

    renderProtectedRoute();

    expect(screen.getByRole("alert")).toHaveTextContent("auth.session_check_error");
    expect(screen.queryByText("Private content")).not.toBeInTheDocument();
  });

  it("redirects an unauthenticated user to login with the original URL", () => {
    vi.mocked(useCurrentUser).mockReturnValue({
      currentUser: null,
      error: null,
      isLoading: false,
    });

    renderProtectedRoute("/private?view=week#today");

    expect(screen.getByText("Login page")).toBeInTheDocument();
    expect(screen.getByText("/private?view=week#today")).toBeInTheDocument();
    expect(screen.queryByText("Private content")).not.toBeInTheDocument();
  });

  it("renders the protected route for an authenticated user", () => {
    vi.mocked(useCurrentUser).mockReturnValue({
      currentUser: {
        id: 1,
        name: "Test User",
        kcal_objective: "2000",
        protein_objective: "100",
        carbs_objective: "250",
        fat_objective: "70",
        default_foods_imported: false,
      },
      error: null,
      isLoading: false,
    });

    renderProtectedRoute();

    expect(screen.getByText("Private content")).toBeInTheDocument();
    expect(screen.queryByText("Login page")).not.toBeInTheDocument();
  });
});
