import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { EnergyCalculator } from "./EnergyCalculator";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { language: "en", resolvedLanguage: "en" },
  }),
}));

describe("EnergyCalculator", () => {
  it.each([
    { sex: "male", activity: "moderate", expectedKcal: 2759 },
    { sex: "female", activity: "sedentary", expectedKcal: 1937 },
  ])(
    "estimates $expectedKcal kcal for $sex with $activity activity",
    async ({ sex, activity, expectedKcal }) => {
      const user = userEvent.setup();
      const onEstimate = vi.fn();
      render(<EnergyCalculator id="calculator" onEstimate={onEstimate} />);

      await user.type(screen.getByRole("spinbutton", { name: "calculator.age" }), "30");
      await user.type(screen.getByRole("spinbutton", { name: "calculator.height" }), "180");
      await user.type(screen.getByRole("spinbutton", { name: "calculator.weight" }), "80");
      await user.selectOptions(screen.getByRole("combobox", { name: "calculator.sex" }), sex);
      await user.selectOptions(
        screen.getByRole("combobox", { name: "calculator.activity" }),
        activity,
      );
      await user.click(screen.getByRole("button", { name: "calculator.calculate" }));

      expect(onEstimate).toHaveBeenCalledExactlyOnceWith(expectedKcal);
      expect(screen.getByRole("status")).toHaveTextContent("calculator.result");
    },
  );
});
