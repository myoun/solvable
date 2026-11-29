import { describe, expect, test } from "bun:test";
import type { SavedSearch } from "@solvable/core";

import { updateSetting, type PutSetting } from "./settings";

const KEY = "explore.savedSearches";
const s = (id: string): SavedSearch => ({ id, name: id, q: "", sort: "id", direction: "asc" });
const append = (item: SavedSearch) => (list: SavedSearch[] | null) => [...(list ?? []), item];

function fakeServer(initial: { value: SavedSearch[]; version: number } | null) {
  let stored = initial;
  const puts: { value: unknown; version: number | null }[] = [];
  const put: PutSetting = async (_key, value, version) => {
    puts.push({ value, version });
    if ((stored?.version ?? null) !== version) return { status: "conflict", current: stored };
    stored = { value: value as SavedSearch[], version: (version ?? 0) + 1 };
    return { status: "saved", version: stored.version };
  };
  return { put, puts, read: () => stored };
}

describe("updateSetting", () => {
  test("creates a missing setting with version null", async () => {
    const server = fakeServer(null);

    const saved = await updateSetting(KEY, null, append(s("a")), server.put);

    expect(saved).toEqual({ value: [s("a")], version: 1 });
    expect(server.puts).toEqual([{ value: [s("a")], version: null }]);
  });

  test("reapplies the change to a newer value saved elsewhere", async () => {
    const server = fakeServer({ value: [s("a"), s("other-device")], version: 2 });

    const saved = await updateSetting(
      KEY,
      { value: [s("a")], version: 1 },
      append(s("b")),
      server.put,
    );

    expect(saved).toEqual({ value: [s("a"), s("other-device"), s("b")], version: 3 });
    expect(server.read()?.value.map((x) => x.id)).toEqual(["a", "other-device", "b"]);
  });

  test("gives up after repeated conflicts", async () => {
    const put: PutSetting = async () => ({
      status: "conflict",
      current: { value: [], version: 9 },
    });

    await expect(updateSetting(KEY, null, append(s("a")), put)).rejects.toThrow("kept conflicting");
  });
});
