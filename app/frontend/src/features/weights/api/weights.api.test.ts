import { beforeEach, describe, expect, it, vi } from "vitest";

import { http } from "@/shared/api/http";

import { deleteWeight, getWeight, getWeights, upsertWeight } from "./weights.api";

vi.mock("@/shared/api/http", () => ({ http: vi.fn() }));

beforeEach(() => {
  vi.mocked(http).mockReset();
});

describe("weights API", () => {
  it("gets weights with the requested filters", async () => {
    const weight = { id: 7, date: "2026-09-25", weight: "80.5" };
    const response = { items: [weight], page: 2, per_page: 10, total: 11 };
    vi.mocked(http).mockResolvedValue(response);

    await expect(getWeights({ page: 2, per_page: 10, from_date: "2026-09-01" })).resolves.toEqual(
      response,
    );
    expect(http).toHaveBeenCalledWith("/api/v1/weights?page=2&per_page=10&from_date=2026-09-01");
  });

  it("gets a weight by id", async () => {
    const weight = { id: 7, date: "2026-09-25", weight: "80.5" };
    vi.mocked(http).mockResolvedValue(weight);

    await expect(getWeight(7)).resolves.toEqual(weight);
    expect(http).toHaveBeenCalledWith("/api/v1/weights/7");
  });

  it("upserts a weight", async () => {
    const data = { date: "2026-09-25", weight: 80.5 };
    const weight = { id: 7, date: data.date, weight: "80.5" };
    vi.mocked(http).mockResolvedValue(weight);

    await expect(upsertWeight(data)).resolves.toEqual(weight);
    expect(http).toHaveBeenCalledWith("/api/v1/weights", { method: "POST", body: data });
  });

  it("deletes a weight by id", async () => {
    vi.mocked(http).mockResolvedValue(undefined);

    await expect(deleteWeight(7)).resolves.toBeUndefined();
    expect(http).toHaveBeenCalledWith("/api/v1/weights/7", { method: "DELETE" });
  });
});
