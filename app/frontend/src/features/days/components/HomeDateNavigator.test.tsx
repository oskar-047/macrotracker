import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { HomeDateNavigator } from "./HomeDateNavigator";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { resolvedLanguage: "en", language: "en" },
  }),
}));

describe("HomeDateNavigator", () => {
  it("passes previous and next day actions to its callbacks", async () => {
    const user = userEvent.setup();
    const onPreviousDay = vi.fn();
    const onNextDay = vi.fn();
    render(
      <HomeDateNavigator
        selectedDate="2026-09-25"
        onDateChange={vi.fn()}
        onPreviousDay={onPreviousDay}
        onNextDay={onNextDay}
      />,
    );

    await user.click(screen.getByRole("button", { name: "date_navigation.previous_day" }));
    await user.click(screen.getByRole("button", { name: "date_navigation.next_day" }));

    expect(onPreviousDay).toHaveBeenCalledOnce();
    expect(onNextDay).toHaveBeenCalledOnce();
  });

  it("reports selected dates and ignores an empty date", () => {
    const onDateChange = vi.fn();
    render(
      <HomeDateNavigator
        selectedDate="2026-09-25"
        onDateChange={onDateChange}
        onPreviousDay={vi.fn()}
        onNextDay={vi.fn()}
      />,
    );
    const date = screen.getByLabelText("date_navigation.selected_date");

    fireEvent.change(date, { target: { value: "2026-09-24" } });
    fireEvent.change(date, { target: { value: "" } });

    expect(onDateChange).toHaveBeenCalledExactlyOnceWith("2026-09-24");
  });
});
