import { queryOptions, type QueryClient } from "@tanstack/react-query";
import type { SettingKey, SettingValue, VersionedSetting } from "@solvable/core";

type Stored<K extends SettingKey> = VersionedSetting<SettingValue<K>> | null;

export const settingQuery = <K extends SettingKey>(key: K) =>
  queryOptions({
    queryKey: ["settings", key],
    staleTime: 30_000,
    queryFn: async (): Promise<Stored<K>> => {
      const res = await fetch(`/api/settings/${key}`);
      if (!res.ok) throw new Error(`Reading ${key} failed: ${res.status}`);
      return ((await res.json()) as { setting: Stored<K> }).setting;
    },
  });

const MAX_ATTEMPTS = 3;

export type PutSetting = (
  key: string,
  value: unknown,
  version: number | null,
) => Promise<{ status: "saved"; version: number } | { status: "conflict"; current: unknown }>;

export const putSetting: PutSetting = async (key, value, version) => {
  const res = await fetch(`/api/settings/${key}`, {
    method: "PUT",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ value, version }),
  });
  if (res.status === 409) {
    return { status: "conflict", current: ((await res.json()) as { current: unknown }).current };
  }
  if (!res.ok) throw new Error(`Saving ${key} failed: ${res.status}`);
  return { status: "saved", version: ((await res.json()) as { version: number }).version };
};

/**
 * Applies `change` to the stored value and saves it. When another device saved first, the
 * same change is applied to that newer value instead, so neither edit is lost.
 */
export async function updateSetting<K extends SettingKey>(
  key: K,
  current: Stored<K>,
  change: (value: SettingValue<K> | null) => SettingValue<K>,
  put: PutSetting = putSetting,
): Promise<VersionedSetting<SettingValue<K>>> {
  let base = current;
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const value = change(base?.value ?? null);
    const result = await put(key, value, base?.version ?? null);
    if (result.status === "saved") return { value, version: result.version };
    base = result.current as Stored<K>;
  }
  throw new Error(`Saving ${key} kept conflicting`);
}

export async function changeSetting<K extends SettingKey>(
  queryClient: QueryClient,
  key: K,
  change: (value: SettingValue<K> | null) => SettingValue<K>,
): Promise<void> {
  const query = settingQuery(key);
  const current = await queryClient.fetchQuery(query);
  const saved = await updateSetting(key, current, change);
  queryClient.setQueryData(query.queryKey, saved);
}
