import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { HttpError } from "./HttpError";
import { http } from "./http";

const fetchMock = vi.fn<typeof fetch>();

function mockResponse(status: number, body: unknown) {
  const json = vi.fn().mockResolvedValue(body);
  fetchMock.mockResolvedValue({
    ok: status >= 200 && status < 300,
    status,
    json,
  } as unknown as Response);
  return json;
}

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("http", () => {
  it("includes credentials and JSON headers by default, then returns the response body", async () => {
    const data = { id: 7 };
    const json = mockResponse(200, data);

    await expect(http<typeof data>("/api/v1/foods/7")).resolves.toEqual(data);
    expect(fetchMock).toHaveBeenCalledWith("/api/v1/foods/7", {
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: undefined,
    });
    expect(json).toHaveBeenCalledOnce();
  });

  it("forwards request options, serializes the body, and allows custom headers", async () => {
    mockResponse(200, { id: 7 });
    const controller = new AbortController();

    await http("/api/v1/foods", {
      method: "POST",
      credentials: "omit",
      headers: { "Content-Type": "application/merge-patch+json", "X-Request-Id": "abc" },
      body: { name: "Oats" },
      signal: controller.signal,
    });

    expect(fetchMock).toHaveBeenCalledWith("/api/v1/foods", {
      credentials: "omit",
      method: "POST",
      headers: { "Content-Type": "application/merge-patch+json", "X-Request-Id": "abc" },
      body: '{"name":"Oats"}',
      signal: controller.signal,
    });
  });

  it.each([
    [null, "null"],
    [false, "false"],
    [0, "0"],
  ])("serializes a defined body of %s", async (body, serialized) => {
    mockResponse(200, {});

    await http("/api/v1/test", { method: "POST", body });

    expect(fetchMock).toHaveBeenCalledWith(
      "/api/v1/test",
      expect.objectContaining({ body: serialized }),
    );
  });

  it("returns undefined for a 204 response without parsing JSON", async () => {
    const json = mockResponse(204, null);

    await expect(http("/api/v1/session/current", { method: "DELETE" })).resolves.toBeUndefined();
    expect(json).not.toHaveBeenCalled();
  });

  it("returns a Blob without parsing successful download responses as JSON", async () => {
    const data = new Blob(['{"schema_version":1}'], { type: "application/json" });
    const blob = vi.fn().mockResolvedValue(data);
    const json = vi.fn();
    fetchMock.mockResolvedValue({ ok: true, status: 200, blob, json } as unknown as Response);

    await expect(http<Blob>("/api/v1/users/me/export", { responseType: "blob" })).resolves.toBe(
      data,
    );
    expect(blob).toHaveBeenCalledOnce();
    expect(json).not.toHaveBeenCalled();
    expect(fetchMock).toHaveBeenCalledWith("/api/v1/users/me/export", {
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: undefined,
    });
  });

  it("parses download errors as JSON and throws the existing HttpError", async () => {
    const body = { detail: "Export failed" };
    mockResponse(500, body);

    await expect(
      http<Blob>("/api/v1/users/me/export", { responseType: "blob" }),
    ).rejects.toMatchObject({ status: 500, body });
  });

  it("throws an HttpError with the status and parsed error body", async () => {
    const body = { detail: "Invalid food" };
    mockResponse(422, body);

    const error: unknown = await http("/api/v1/foods").catch((caught: unknown) => caught);
    expect(error).toBeInstanceOf(HttpError);
    expect(error).toMatchObject({
      name: "HttpError",
      status: 422,
      body,
      message: "HTTP 422",
    });
  });

  it("uses a null error body when error JSON cannot be parsed", async () => {
    const json = mockResponse(500, null);
    json.mockRejectedValue(new SyntaxError("Invalid JSON"));

    await expect(http("/api/v1/foods")).rejects.toMatchObject({ status: 500, body: null });
  });

  it("propagates fetch and successful response parsing failures", async () => {
    const networkError = new TypeError("Network error");
    fetchMock.mockRejectedValueOnce(networkError);
    await expect(http("/api/v1/foods")).rejects.toBe(networkError);

    const jsonError = new SyntaxError("Invalid JSON");
    const json = mockResponse(200, null);
    json.mockRejectedValue(jsonError);
    await expect(http("/api/v1/foods")).rejects.toBe(jsonError);
  });
});
