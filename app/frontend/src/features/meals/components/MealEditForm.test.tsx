import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { MealApiResponse, MealUpdateMutation } from "../api/meals.types";
import { usePatchMeal } from "../hooks/usePatchMeal";
import { meal } from "../meal.fixtures";
import { MealEditForm } from "./MealEditForm";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));
vi.mock("../hooks/usePatchMeal", () => ({ usePatchMeal: vi.fn() }));

const patchMeal = vi.fn<(data: MealUpdateMutation) => Promise<MealApiResponse>>();
const onClose = vi.fn();

function renderForm() {
  return render(
    <MealEditForm
      mealId={meal.id}
      mealType={meal.meal_type}
      onClose={onClose}
      quantity={meal.quantity}
    />,
  );
}

beforeEach(() => {
  patchMeal.mockReset();
  patchMeal.mockResolvedValue(meal);
  onClose.mockReset();
  vi.mocked(usePatchMeal).mockReturnValue({
    patchMeal,
    error: undefined,
    isPatching: false,
  });
});

describe("MealEditForm", () => {
  it("shows the recorded quantity and selected meal type", () => {
    renderForm();

    expect(screen.getByRole("spinbutton", { name: /edit\.quantity_label/ })).toHaveValue(
      meal.quantity,
    );
    const mealType = screen.getByRole("combobox", { name: "edit.meal_type_label" });
    expect(mealType).toHaveValue(meal.meal_type);
  });

  it("saves only quantity and meal type and closes after the request succeeds", async () => {
    const user = userEvent.setup();
    let resolveSave!: (value: MealApiResponse) => void;
    patchMeal.mockReturnValueOnce(
      new Promise<MealApiResponse>((resolve) => {
        resolveSave = resolve;
      }),
    );
    renderForm();

    const quantity = screen.getByRole("spinbutton", { name: /edit\.quantity_label/ });
    await user.clear(quantity);
    await user.type(quantity, "250");
    await user.selectOptions(
      screen.getByRole("combobox", { name: "edit.meal_type_label" }),
      "dinner",
    );
    await user.click(screen.getByRole("button", { name: "actions.save" }));

    expect(patchMeal).toHaveBeenCalledExactlyOnceWith({
      mealId: meal.id,
      data: { quantity: 250, meal_type: "dinner" },
    });
    expect(onClose).not.toHaveBeenCalled();

    await act(async () => {
      resolveSave({ ...meal, quantity: 250, meal_type: "dinner" });
    });
    expect(onClose).toHaveBeenCalledOnce();
  });

  it("cancels without saving", async () => {
    const user = userEvent.setup();
    renderForm();

    await user.clear(screen.getByRole("spinbutton", { name: /edit\.quantity_label/ }));
    await user.click(screen.getByRole("button", { name: "actions.cancel" }));

    expect(onClose).toHaveBeenCalledOnce();
    expect(patchMeal).not.toHaveBeenCalled();
  });

  it.each(["", "0", "1.5", "10001"])("prevents saving an invalid quantity: %j", async (value) => {
    const user = userEvent.setup();
    renderForm();

    fireEvent.change(screen.getByRole("spinbutton", { name: /edit\.quantity_label/ }), {
      target: { value },
    });
    const save = screen.getByRole("button", { name: "actions.save" });
    expect(save).toBeDisabled();
    await user.click(save);

    expect(patchMeal).not.toHaveBeenCalled();
    expect(onClose).not.toHaveBeenCalled();
  });

  it.each(["1", "10000"])("accepts the quantity boundary %s", async (value) => {
    const user = userEvent.setup();
    renderForm();

    fireEvent.change(screen.getByRole("spinbutton", { name: /edit\.quantity_label/ }), {
      target: { value },
    });
    await user.click(screen.getByRole("button", { name: "actions.save" }));

    expect(patchMeal).toHaveBeenCalledWith({
      mealId: meal.id,
      data: { quantity: Number(value), meal_type: meal.meal_type },
    });
  });

  it("disables form controls while saving", () => {
    vi.mocked(usePatchMeal).mockReturnValue({ patchMeal, error: undefined, isPatching: true });
    renderForm();

    expect(screen.getByRole("spinbutton", { name: /edit\.quantity_label/ })).toBeDisabled();
    expect(screen.getByRole("combobox", { name: "edit.meal_type_label" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "edit.saving" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "actions.cancel" })).toBeDisabled();
  });

  it("keeps entered values after a failed save, shows the error and allows retry", async () => {
    const user = userEvent.setup();
    const error = new Error("Request failed");
    patchMeal.mockRejectedValueOnce(error);
    const { rerender } = renderForm();

    const quantity = screen.getByRole("spinbutton", { name: /edit\.quantity_label/ });
    await user.clear(quantity);
    await user.type(quantity, "250");
    await user.selectOptions(
      screen.getByRole("combobox", { name: "edit.meal_type_label" }),
      "breakfast",
    );
    await user.click(screen.getByRole("button", { name: "actions.save" }));
    await waitFor(() => expect(patchMeal).toHaveBeenCalledOnce());

    vi.mocked(usePatchMeal).mockReturnValue({ patchMeal, error, isPatching: false });
    rerender(
      <MealEditForm
        mealId={meal.id}
        mealType={meal.meal_type}
        onClose={onClose}
        quantity={meal.quantity}
      />,
    );

    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(quantity).toHaveValue(250);
    expect(screen.getByRole("combobox", { name: "edit.meal_type_label" })).toHaveValue("breakfast");
    expect(onClose).not.toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: "actions.save" }));
    expect(patchMeal).toHaveBeenCalledTimes(2);
    expect(onClose).toHaveBeenCalledOnce();
  });
});
