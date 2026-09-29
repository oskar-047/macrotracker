import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { AccountSettingsForm } from "./AccountSettingsForm";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

const currentUser = {
  id: 1,
  name: "Alex",
  kcal_objective: "2000",
  protein_objective: "120",
  carbs_objective: "250",
  fat_objective: "70",
};

describe("AccountSettingsForm", () => {
  it("submits the edited name and numeric objectives", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(
      <AccountSettingsForm currentUser={currentUser} isSubmitting={false} onSubmit={onSubmit} />,
    );

    const nameInput = screen.getByRole("textbox", { name: "profile.form.name_label" });
    const proteinInput = screen.getByRole("spinbutton", { name: /profile\.form\.protein_label/ });
    expect(nameInput).toHaveValue("Alex");
    expect(screen.getByRole("spinbutton", { name: /profile\.form\.kcal_label/ })).toHaveValue(2000);

    fireEvent.change(nameInput, { target: { value: "Alex Smith" } });
    fireEvent.change(proteinInput, { target: { value: "125.5" } });
    await user.click(screen.getByRole("button", { name: "profile.form.submit" }));

    expect(onSubmit).toHaveBeenCalledOnce();
    expect(onSubmit).toHaveBeenCalledWith({
      name: "Alex Smith",
      kcal_objective: 2000,
      protein_objective: 125.5,
      carbs_objective: 250,
      fat_objective: 70,
    });
  });

  it("disables submission while saving", () => {
    render(<AccountSettingsForm currentUser={currentUser} isSubmitting onSubmit={vi.fn()} />);

    expect(screen.getByRole("button", { name: "profile.form.submitting" })).toBeDisabled();
  });
});
