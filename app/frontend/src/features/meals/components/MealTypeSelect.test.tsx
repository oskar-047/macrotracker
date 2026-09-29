import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { MealTypeSelect } from "./MealTypeSelect";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string) => key,
  }),
}));

describe("MealTypeSelect", () => {
  it("shows all meal types with their translation keys and the selected value", () => {
    render(
      <label>
        Meal type
        <MealTypeSelect onChange={vi.fn()} value="lunch" />
      </label>,
    );

    expect(screen.getByRole("combobox", { name: "Meal type" })).toHaveValue("lunch");
    const options = [
      ["breakfast", "types.breakfast"],
      ["mid_morning", "types.mid_morning"],
      ["lunch", "types.lunch"],
      ["snack", "types.snack"],
      ["dinner", "types.dinner"],
    ];
    expect(screen.getAllByRole("option")).toHaveLength(options.length);
    for (const [value, label] of options) {
      expect(screen.getByRole("option", { name: label })).toHaveValue(value);
    }
  });

  it("reports the selected type and prevents changes when disabled", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { rerender } = render(<MealTypeSelect onChange={onChange} value="lunch" />);

    await user.selectOptions(screen.getByRole("combobox"), "dinner");
    expect(onChange).toHaveBeenCalledExactlyOnceWith("dinner");

    rerender(<MealTypeSelect disabled onChange={onChange} value="dinner" />);
    const select = screen.getByRole("combobox");
    expect(select).toHaveValue("dinner");
    expect(select).toBeDisabled();
    await user.selectOptions(select, "breakfast");
    expect(onChange).toHaveBeenCalledOnce();
  });
});
