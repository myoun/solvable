import { queryOptions } from "@tanstack/react-query";

import { api } from "./api";

export const healthQuery = queryOptions({
  queryKey: ["health"],
  queryFn: async () => {
    const res = await api.api.health.$get();
    if (!res.ok) throw new Error(`Health check failed: ${res.status}`);
    return res.json();
  },
});
