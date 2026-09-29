import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { PaginationControls } from "./PaginationControls";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string, options?: { page: number; total: number }) =>
      key === "pagination.status" && options ? `Page ${options.page} of ${options.total}` : key,
  }),
}));

describe("PaginationControls", () => {
  it("shows the calculated page count and passes adjacent pages to the callback", async () => {
    const user = userEvent.setup();
    const onPageChange = vi.fn();
    render(<PaginationControls page={2} perPage={20} total={51} onPageChange={onPageChange} />);

    expect(screen.getByText("Page 2 of 3")).toBeInTheDocument();
    const previous = screen.getByRole("button", { name: "pagination.previous" });
    const next = screen.getByRole("button", { name: "pagination.next" });
    expect(previous).toBeEnabled();
    expect(next).toBeEnabled();

    await user.click(previous);
    await user.click(next);

    expect(onPageChange).toHaveBeenCalledTimes(2);
    expect(onPageChange).toHaveBeenNthCalledWith(1, 1);
    expect(onPageChange).toHaveBeenNthCalledWith(2, 3);
  });

  it("disables the previous button on the first page", async () => {
    const user = userEvent.setup();
    const onPageChange = vi.fn();
    render(<PaginationControls page={1} perPage={10} total={20} onPageChange={onPageChange} />);

    const previous = screen.getByRole("button", { name: "pagination.previous" });
    expect(previous).toBeDisabled();
    expect(screen.getByText("Page 1 of 2")).toBeInTheDocument();
    await user.click(previous);
    expect(onPageChange).not.toHaveBeenCalled();
  });

  it("disables the next button on the last page", async () => {
    const user = userEvent.setup();
    const onPageChange = vi.fn();
    render(<PaginationControls page={3} perPage={10} total={25} onPageChange={onPageChange} />);

    const next = screen.getByRole("button", { name: "pagination.next" });
    expect(next).toBeDisabled();
    expect(screen.getByText("Page 3 of 3")).toBeInTheDocument();
    await user.click(next);
    expect(onPageChange).not.toHaveBeenCalled();
  });

  it("treats an empty result as one page with no available navigation", () => {
    render(<PaginationControls page={1} perPage={10} total={0} onPageChange={vi.fn()} />);

    expect(screen.getByText("Page 1 of 1")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "pagination.previous" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "pagination.next" })).toBeDisabled();
  });
});
