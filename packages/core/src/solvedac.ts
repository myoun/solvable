export type SolvedacLinkResult = "linked" | "denied" | "failed" | "invalid_state" | "signed_out";

export interface SolvedacLinkStatus {
  solvedacId: number;
  handle: string;
  scopes: string[];
}
