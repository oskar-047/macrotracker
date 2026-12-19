import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { AccountSettingsForm } from "./AccountSettingsForm";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { language: "en", resolvedLanguage: "en" },
  }),
}));

vi.mock("./EnergyCalculator", () => ({
  EnergyCalculator: ({ onEstimate }: { onEstimate: (kcal: number) => void }) => (
    <button onClick={() => onEstimate(2400)} type="button">
      Apply estimate
    </button>
  ),
}));

const currentUser = {
  id: 1,
  name: "Alex",
  kcal_objective: "2000",
  protein_objective: "120",
  carbs_objective: "250",
  fat_objective: "70",
  default_foods_imported: false,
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
    fireEvent.change(proteinInput, { target: { value: "105.5" } });
    await user.click(screen.getByRole("button", { name: "profile.form.submit" }));

    expect(onSubmit).toHaveBeenCalledExactlyOnceWith({
      name: "Alex Smith",
      kcal_objective: 2000,
      protein_objective: 105.5,
      carbs_objective: 250,
      fat_objective: 70,
    });
  });

  it.each(["90", "110"])(
    "saves without warning when protein %s makes the difference exactly 4%%",
    async (protein) => {
      const user = userEvent.setup();
      const onSubmit = vi.fn().mockResolvedValue(undefined);
      render(
        <AccountSettingsForm
          currentUser={{
            ...currentUser,
            kcal_objective: "1000",
            protein_objective: protein,
            carbs_objective: "60",
            fat_objective: "40",
          }}
          isSubmitting={false}
          onSubmit={onSubmit}
        />,
      );

      await user.click(screen.getByRole("button", { name: "profile.form.submit" }));

      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
      expect(onSubmit).toHaveBeenCalledExactlyOnceWith({
        name: currentUser.name,
        kcal_objective: 1000,
        protein_objective: Number(protein),
        carbs_objective: 60,
        fat_objective: 40,
      });
    },
  );

  it.each(["89.9", "110.1"])(
    "requires confirmation when protein %s makes the difference exceed 4%%",
    async (protein) => {
      const user = userEvent.setup();
      const onSubmit = vi.fn().mockResolvedValue(undefined);
      render(
        <AccountSettingsForm
          currentUser={{
            ...currentUser,
            kcal_objective: "1000",
            protein_objective: protein,
            carbs_objective: "60",
            fat_objective: "40",
          }}
          isSubmitting={false}
          onSubmit={onSubmit}
        />,
      );

      await user.click(screen.getByRole("button", { name: "profile.form.submit" }));

      expect(screen.getByRole("alert")).toHaveTextContent("profile.form.macro_warning");
      expect(onSubmit).not.toHaveBeenCalled();
    },
  );

  it("allows reviewing the warning or saving despite the difference", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(
      <AccountSettingsForm currentUser={currentUser} isSubmitting={false} onSubmit={onSubmit} />,
    );

    await user.click(screen.getByRole("button", { name: "profile.form.submit" }));
    await user.click(screen.getByRole("button", { name: "profile.form.review" }));
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: "profile.form.submit" }));
    await user.click(screen.getByRole("button", { name: "profile.form.save_anyway" }));

    expect(onSubmit).toHaveBeenCalledExactlyOnceWith({
      name: currentUser.name,
      kcal_objective: 2000,
      protein_objective: 120,
      carbs_objective: 250,
      fat_objective: 70,
    });
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("updates the calorie field from the calculator without saving", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(
      <AccountSettingsForm currentUser={currentUser} isSubmitting={false} onSubmit={onSubmit} />,
    );

    await user.click(screen.getByRole("button", { name: "calculator.open" }));
    await user.click(screen.getByRole("button", { name: "Apply estimate" }));

    expect(screen.getByRole("spinbutton", { name: /profile\.form\.kcal_label/ })).toHaveValue(2400);
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("disables submission while saving", () => {
    render(<AccountSettingsForm currentUser={currentUser} isSubmitting onSubmit={vi.fn()} />);

    expect(screen.getByRole("button", { name: "profile.form.submitting" })).toBeDisabled();
  });
});
