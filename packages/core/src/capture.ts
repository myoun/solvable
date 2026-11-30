export type Judge = "boj" | "doj";

export interface JudgeProblem {
  judge: Judge;
  problemKey: string;
  sourceUrl: string;
}

export interface StatementSection {
  title: string;
  html: string;
}

export interface StatementSample {
  input: string;
  output: string;
  explanationHtml: string | null;
}

export interface ProblemCapture {
  sourceUrl: string;
  title: string;
  sections: StatementSection[];
  limits: { time: string | null; memory: string | null };
  samples: StatementSample[];
}

export interface CapturedStatement extends ProblemCapture, JudgeProblem {
  capturedAt: string;
}

export function parseJudgeProblem(value: string): JudgeProblem | null {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" || url.username || url.password || url.port) return null;
  if (url.hostname === "acmicpc.net" || url.hostname === "www.acmicpc.net") {
    const key = /^\/problem\/([1-9]\d*)\/?$/.exec(url.pathname)?.[1];
    return key
      ? { judge: "boj", problemKey: key, sourceUrl: `https://www.acmicpc.net/problem/${key}` }
      : null;
  }
  if (url.hostname === "doj.kr") {
    const key =
      /^\/(?:[a-z]{2}(?:-[A-Za-z0-9]+)*\/)?problems\/([A-Za-z0-9][A-Za-z0-9_-]*)\/?$/.exec(
        url.pathname,
      )?.[1];
    return key
      ? { judge: "doj", problemKey: key, sourceUrl: `https://doj.kr/ko/problems/${key}` }
      : null;
  }
  return null;
}

const record = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const nullableString = (value: unknown): value is string | null =>
  value === null || typeof value === "string";

export function parseProblemCapture(value: unknown): ProblemCapture | null {
  if (
    !record(value) ||
    typeof value.sourceUrl !== "string" ||
    typeof value.title !== "string" ||
    !value.title.trim() ||
    !Array.isArray(value.sections) ||
    value.sections.length === 0 ||
    !Array.isArray(value.samples) ||
    !record(value.limits) ||
    !nullableString(value.limits.time) ||
    !nullableString(value.limits.memory)
  )
    return null;
  const source = parseJudgeProblem(value.sourceUrl);
  if (!source) return null;
  const sections: StatementSection[] = [];
  for (const section of value.sections) {
    if (!record(section) || typeof section.title !== "string" || typeof section.html !== "string")
      return null;
    sections.push({ title: section.title, html: section.html });
  }
  const samples: StatementSample[] = [];
  for (const sample of value.samples) {
    if (
      !record(sample) ||
      typeof sample.input !== "string" ||
      typeof sample.output !== "string" ||
      !nullableString(sample.explanationHtml)
    )
      return null;
    samples.push({
      input: sample.input,
      output: sample.output,
      explanationHtml: sample.explanationHtml,
    });
  }
  return {
    sourceUrl: source.sourceUrl,
    title: value.title,
    sections,
    limits: { time: value.limits.time, memory: value.limits.memory },
    samples,
  };
}
