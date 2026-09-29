import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { HttpError } from "@/shared/api/HttpError";

import { ApiErrorMessage } from "./ApiErrorMessage";

describe("ApiErrorMessage", () => {
  it("renders nothing when there is no error", () => {
    const { rerender } = render(<ApiErrorMessage error={null} />);

    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    rerender(<ApiErrorMessage error={undefined} />);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("shows an ordinary error message in an alert", () => {
    render(<ApiErrorMessage error={new Error("Connection lost")} />);

    expect(screen.getByRole("alert")).toHaveTextContent("Connection lost");
  });

  it("shows a client error detail or the default client message", () => {
    const { rerender } = render(
      <ApiErrorMessage error={new HttpError(422, { detail: "Invalid weight" })} />,
    );

    expect(screen.getByRole("alert")).toHaveTextContent("Invalid weight");
    rerender(<ApiErrorMessage error={new HttpError(400, null)} />);
    expect(screen.getByRole("alert")).toHaveTextContent("The request could not be completed.");
  });

  it("hides server error details and uses a fallback for unknown errors", () => {
    const { rerender } = render(
      <ApiErrorMessage error={new HttpError(500, { detail: "Internal database detail" })} />,
    );

    expect(screen.getByRole("alert")).toHaveTextContent(
      "The server could not complete the request.",
    );
    expect(screen.queryByText("Internal database detail")).not.toBeInTheDocument();
    rerender(<ApiErrorMessage error="unknown error" />);
    expect(screen.getByRole("alert")).toHaveTextContent("An unexpected error occurred.");
  });
});
