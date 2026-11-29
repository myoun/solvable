export const PROBLEM_SORTS = ["id", "level", "solved", "average_try", "random"] as const;
export type ProblemSort = (typeof PROBLEM_SORTS)[number];
export type SortDirection = "asc" | "desc";

export type ProblemStatus = "solved" | "partial" | "tried" | null;

export interface ProblemSummary {
  problemId: number;
  title: string;
  level: number;
  solvedUserCount: number;
  tags: string[];
  status: ProblemStatus;
  /** The first contest the problem appeared in, if any. */
  source: string | null;
}

export interface SearchDiagnostic {
  start: number;
  end: number;
  severity: "error" | "warning";
  code: string;
  message: string;
}

export interface ProblemSearchPage {
  problems: ProblemSummary[];
  total: number;
  page: number;
  pageSize: number;
  diagnostics: SearchDiagnostic[];
}

export interface TagInfo {
  key: string;
  name: string;
  aliases: string[];
}

export const SUGGEST_TOPICS = ["source", "solved_by"] as const;
export type SuggestTopic = (typeof SUGGEST_TOPICS)[number];

export interface SearchSuggestion {
  value: string;
  detail: string | null;
}

export interface ProblemLink {
  ojId: string;
  name: string;
  url: string;
}

export interface ProblemDetail {
  problemId: number;
  title: string;
  /** The title in its original language, when it differs from `title`. */
  originalTitle: string | null;
  level: number;
  solvedUserCount: number;
  votedUserCount: number;
  tags: string[];
  status: ProblemStatus;
  rated: boolean;
  standard: boolean;
  links: ProblemLink[];
  contests: { id: number; name: string }[];
}
