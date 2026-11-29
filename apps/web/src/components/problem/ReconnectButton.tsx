import { useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";

import { solvedacLinkQuery } from "../../lib/session";
import { Button } from "../ui/Button/Button";

/** For a revoked solved.ac link: forget it locally and go back to the linking step. */
export function ReconnectButton() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  return (
    <Button
      variant="secondary"
      onClick={async () => {
        queryClient.setQueryData(solvedacLinkQuery.queryKey, null);
        await navigate({ to: "/onboarding" });
      }}
    >
      다시 연결
    </Button>
  );
}
