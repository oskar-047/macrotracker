import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useDeleteWeight } from "../hooks/useDeleteWeight";
import { useWeights } from "../hooks/useWeights";
import { WeightDeleteForm } from "./WeightDeleteForm";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));
vi.mock("../hooks/useWeights", () => ({ useWeights: vi.fn() }));
vi.mock("../hooks/useDeleteWeight", () => ({ useDeleteWeight: vi.fn() }));

const weight = { id: 7, date: "2026-10-05", weight: "78.400" };
const deleteWeight = vi.fn();

function renderForm() {
  const onDateChange = vi.fn();
  const onCancel = vi.fn();
  const view = render(
    <WeightDeleteForm date={weight.date} onDateChange={onDateChange} onCancel={onCancel} />,
  );
  return { ...view, onDateChange, onCancel };
}

beforeEach(() => {
  vi.clearAllMocks();
  deleteWeight.mockResolvedValue(undefined);
  vi.mocked(useWeights).mockReturnValue({
    weights: [weight],
    pagination: null,
    error: undefined,
    isError: false,
    isLoading: false,
  });
  vi.mocked(useDeleteWeight).mockReturnValue({
    deleteWeight,
    error: undefined,
    isDeleting: false,
  });
});

describe("WeightDeleteForm", () => {
  it("shows the selected date's weight as read-only and deletes its ID", async () => {
    const user = userEvent.setup();
    renderForm();

    expect(useWeights).toHaveBeenCalledWith({ from_date: weight.date, to_date: weight.date });
    const recordedWeight = screen.getByRole("textbox", { name: "delete.weight_label" });
    expect(recordedWeight).toHaveValue("78.400 kg");
    expect(recordedWeight).toHaveAttribute("readonly");
    await user.click(screen.getByRole("button", { name: "delete.submit" }));

    expect(deleteWeight).toHaveBeenCalledExactlyOnceWith(weight.id);
    expect(await screen.findByRole("status")).toHaveTextContent("feedback.deleted");
    expect(screen.getByRole("button", { name: "delete.submit" })).toBeDisabled();
    expect(recordedWeight).toHaveValue("");
  });

  it("clears deletion feedback and re-enables deletion when the date changes", async () => {
    const user = userEvent.setup();
    const { rerender, onDateChange, onCancel } = renderForm();
    await user.click(screen.getByRole("button", { name: "delete.submit" }));

    expect(await screen.findByRole("status")).toHaveTextContent("feedback.deleted");
    const nextWeight = { id: 8, date: "2026-10-04", weight: "79.000" };
    fireEvent.change(screen.getByLabelText("form.date_label"), {
      target: { value: nextWeight.date },
    });
    vi.mocked(useWeights).mockReturnValue({
      weights: [nextWeight],
      pagination: null,
      error: undefined,
      isError: false,
      isLoading: false,
    });
    rerender(
      <WeightDeleteForm date={nextWeight.date} onDateChange={onDateChange} onCancel={onCancel} />,
    );

    expect(screen.queryByText("feedback.deleted")).not.toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "delete.weight_label" })).toHaveValue("79.000 kg");
    expect(screen.getByRole("button", { name: "delete.submit" })).toBeEnabled();
  });

  it("queries a new date and does not allow deleting a previous date's record", () => {
    const { onDateChange, onCancel, rerender } = renderForm();
    fireEvent.change(screen.getByLabelText("form.date_label"), {
      target: { value: "2026-10-04" },
    });

    expect(onDateChange).toHaveBeenCalledExactlyOnceWith("2026-10-04");
    rerender(
      <WeightDeleteForm date="2026-10-04" onDateChange={onDateChange} onCancel={onCancel} />,
    );
    expect(useWeights).toHaveBeenLastCalledWith({ from_date: "2026-10-04", to_date: "2026-10-04" });
    expect(screen.getByRole("textbox", { name: "delete.weight_label" })).toHaveValue("");
    expect(screen.getByRole("status")).toHaveTextContent("delete.empty");
    expect(screen.getByRole("button", { name: "delete.submit" })).toBeDisabled();
  });

  it("shows an empty state when the date has no record", () => {
    vi.mocked(useWeights).mockReturnValue({
      weights: [],
      pagination: null,
      error: undefined,
      isError: false,
      isLoading: false,
    });
    renderForm();

    expect(screen.getByRole("status")).toHaveTextContent("delete.empty");
    expect(screen.getByRole("button", { name: "delete.submit" })).toBeDisabled();
  });

  it("disables deletion while loading the selected date", () => {
    vi.mocked(useWeights).mockReturnValue({
      weights: [weight],
      pagination: null,
      error: undefined,
      isError: false,
      isLoading: true,
    });
    renderForm();

    expect(screen.getByRole("status")).toHaveTextContent("delete.loading");
    expect(screen.getByRole("textbox", { name: "delete.weight_label" })).toHaveValue("");
    expect(screen.getByRole("button", { name: "delete.submit" })).toBeDisabled();
  });

  it("shows a query error and prevents deletion", () => {
    vi.mocked(useWeights).mockReturnValue({
      weights: [weight],
      pagination: null,
      error: new Error("Loading failed"),
      isError: true,
      isLoading: false,
    });
    renderForm();

    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "delete.submit" })).toBeDisabled();
  });

  it("locks the date and buttons while deleting", () => {
    vi.mocked(useDeleteWeight).mockReturnValue({
      deleteWeight,
      error: undefined,
      isDeleting: true,
    });
    renderForm();

    expect(screen.getByLabelText("form.date_label")).toBeDisabled();
    expect(screen.getByRole("button", { name: "delete.deleting" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "delete.cancel" })).toBeDisabled();
  });

  it("keeps the record available when deletion fails and displays the error", async () => {
    const user = userEvent.setup();
    const error = new Error("Deletion failed");
    deleteWeight.mockRejectedValue(error);
    const { rerender, onDateChange, onCancel } = renderForm();
    await user.click(screen.getByRole("button", { name: "delete.submit" }));
    expect(deleteWeight).toHaveBeenCalledExactlyOnceWith(weight.id);

    // Re-render with the error exposed by the mutation hook.
    vi.mocked(useDeleteWeight).mockReturnValue({ deleteWeight, error, isDeleting: false });
    rerender(
      <WeightDeleteForm date={weight.date} onDateChange={onDateChange} onCancel={onCancel} />,
    );
    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "delete.weight_label" })).toHaveValue("78.400 kg");
    expect(screen.getByRole("button", { name: "delete.submit" })).toBeEnabled();
    expect(screen.queryByText("feedback.deleted")).not.toBeInTheDocument();
    expect(onCancel).not.toHaveBeenCalled();
  });

  it("cancels without deleting", async () => {
    const user = userEvent.setup();
    const { onCancel } = renderForm();
    await user.click(screen.getByRole("button", { name: "delete.cancel" }));

    expect(onCancel).toHaveBeenCalledOnce();
    expect(deleteWeight).not.toHaveBeenCalled();
  });
});
