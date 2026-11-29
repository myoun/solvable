import { createFileRoute, notFound } from "@tanstack/react-router";

import { ProblemScreen } from "../../components/problem/ProblemScreen";

export const Route = createFileRoute("/_app/problems/$problemId")({
  params: {
    parse: ({ problemId }) => {
      const id = Number(problemId);
      if (!Number.isSafeInteger(id) || id < 1) throw notFound();
      return { problemId: id };
    },
    stringify: ({ problemId }) => ({ problemId: String(problemId) }),
  },
  component: function ProblemRoute() {
    const { problemId } = Route.useParams();
    return <ProblemScreen key={problemId} problemId={problemId} />;
  },
});
