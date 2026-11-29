import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";

import { healthQuery } from "../../lib/queries";

export const Route = createFileRoute("/_app/")({
  component: Home,
});

function Home() {
  const health = useQuery(healthQuery);

  return (
    <div style={{ padding: "var(--space-6)" }}>
      <h1>Solvable</h1>
      <p style={{ color: "var(--color-text-secondary)" }}>
        API:{" "}
        {health.isPending
          ? "확인 중…"
          : health.isError
            ? "연결 실패"
            : `${health.data.status} (${health.data.service})`}
      </p>
    </div>
  );
}
