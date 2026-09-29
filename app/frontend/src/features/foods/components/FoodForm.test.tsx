import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import type { FoodCreateApiRequest } from "../api/foods.types";
import { FoodForm } from "./FoodForm";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

describe("FoodForm", () => {
  it("shows initial values and submits numeric field values as numbers", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn(async () => {});
    const initialValues: FoodCreateApiRequest = {
      name: "Oats",
      kcal: 389,
      protein: 16.9,
      carbs: 66.3,
      fat: 6.9,
    };
    render(
      <FoodForm
        initialValues={initialValues}
        isSubmitting={false}
        submitLabel="Save changes"
        submittingLabel="Saving..."
        onSubmit={onSubmit}
      />,
    );

    const fat = screen.getByRole("spinbutton", { name: /form\.fat_label/ });
    expect(screen.getByRole("textbox", { name: "form.name_label" })).toHaveValue("Oats");
    expect(screen.getByRole("spinbutton", { name: /form\.kcal_label/ })).toHaveValue(389);
    expect(screen.getByRole("spinbutton", { name: /form\.protein_label/ })).toHaveValue(16.9);
    expect(screen.getByRole("spinbutton", { name: /form\.carbs_label/ })).toHaveValue(66.3);
    expect(fat).toHaveValue(6.9);

    await user.clear(fat);
    await user.type(fat, "7.25");
    await user.click(screen.getByRole("button", { name: "Save changes" }));

    expect(onSubmit).toHaveBeenCalledWith({ ...initialValues, fat: 7.25 });
  });

  it("clears the form after a successful creation when reset is enabled", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn(async () => {});
    render(
      <FoodForm
        isSubmitting={false}
        resetOnSuccess={true}
        submitLabel="Create food"
        submittingLabel="Creating..."
        onSubmit={onSubmit}
      />,
    );

    const name = screen.getByRole("textbox", { name: "form.name_label" });
    const kcal = screen.getByRole("spinbutton", { name: /form\.kcal_label/ });
    await user.type(name, "Rice");
    await user.clear(kcal);
    await user.type(kcal, "130");
    await user.click(screen.getByRole("button", { name: "Create food" }));

    await waitFor(() => expect(name).toHaveValue(""));
    expect(kcal).toHaveValue(0);
  });

  it("disables submission and shows its progress label while submitting", () => {
    const onSubmit = vi.fn(async () => {});
    render(
      <FoodForm
        isSubmitting
        submitLabel="Create food"
        submittingLabel="Creating"
        onSubmit={onSubmit}
      />,
    );

    expect(screen.getByRole("button", { name: "Creating" })).toBeDisabled();
  });
});
