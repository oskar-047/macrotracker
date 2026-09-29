import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { WeightForm } from "./WeightForm";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

describe("WeightForm", () => {
  it("submits the selected date and a numeric weight", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(<WeightForm initialDate="2026-09-20" isSubmitting={false} onSubmit={onSubmit} />);

    const dateInput = screen.getByLabelText("form.date_label");
    const weightInput = screen.getByRole("spinbutton", { name: /form\.weight_label/ });
    const submitButton = screen.getByRole("button", { name: "form.submit" });
    expect(dateInput).toHaveValue("2026-09-20");
    expect(submitButton).toBeDisabled();

    fireEvent.change(dateInput, { target: { value: "2026-09-25" } });
    fireEvent.change(weightInput, { target: { value: "80.5" } });
    expect(submitButton).toBeEnabled();
    await user.click(submitButton);

    expect(onSubmit).toHaveBeenCalledOnce();
    expect(onSubmit).toHaveBeenCalledWith({ date: "2026-09-25", weight: 80.5 });
  });

  it("disables submission while saving", () => {
    render(<WeightForm initialDate="2026-09-25" isSubmitting onSubmit={vi.fn()} />);

    expect(screen.getByRole("button", { name: "form.submitting" })).toBeDisabled();
  });
});
