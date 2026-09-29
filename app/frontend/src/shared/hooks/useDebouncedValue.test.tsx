import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useDebouncedValue } from "./useDebouncedValue";

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

describe("useDebouncedValue", () => {
  it("returns the initial value and waits for the delay before updating", () => {
    const { result, rerender } = renderHook(({ value }) => useDebouncedValue(value, 300), {
      initialProps: { value: "first" },
    });

    expect(result.current).toBe("first");
    rerender({ value: "second" });
    expect(result.current).toBe("first");

    act(() => vi.advanceTimersByTime(299));
    expect(result.current).toBe("first");
    act(() => vi.advanceTimersByTime(1));
    expect(result.current).toBe("second");
  });

  it("cancels a pending update when the value changes", () => {
    const { result, rerender } = renderHook(({ value }) => useDebouncedValue(value, 300), {
      initialProps: { value: "first" },
    });

    rerender({ value: "second" });
    act(() => vi.advanceTimersByTime(200));
    rerender({ value: "third" });
    act(() => vi.advanceTimersByTime(100));
    expect(result.current).toBe("first");

    act(() => vi.advanceTimersByTime(200));
    expect(result.current).toBe("third");
  });

  it("reschedules the update when the delay changes and clears it on unmount", () => {
    const { result, rerender, unmount } = renderHook(
      ({ value, delay }) => useDebouncedValue(value, delay),
      { initialProps: { value: "first", delay: 300 } },
    );

    rerender({ value: "second", delay: 300 });
    act(() => vi.advanceTimersByTime(100));
    rerender({ value: "second", delay: 500 });
    act(() => vi.advanceTimersByTime(200));
    expect(result.current).toBe("first");

    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });
});
