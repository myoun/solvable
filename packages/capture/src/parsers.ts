import {
  parseJudgeProblem,
  type Judge,
  type ProblemCapture,
  type StatementSection,
} from "@solvable/core";

function prose(element: Element): string {
  const copy = element.cloneNode(true);
  if (!(copy instanceof element.ownerDocument.defaultView!.Element)) return "";
  for (const math of copy.querySelectorAll(".katex-display, .katex, mjx-container")) {
    if (!math.parentNode) continue;
    const tex = math.querySelector('annotation[encoding="application/x-tex"]')?.textContent;
    if (tex !== null && tex !== undefined) {
      const display =
        math.classList.contains("katex-display") || math.getAttribute("display") === "true";
      math.replaceWith(element.ownerDocument.createTextNode(display ? `$$${tex}$$` : `$${tex}$`));
    }
  }
  for (const script of copy.querySelectorAll('script[type^="math/tex"]')) {
    const delimiter = script.getAttribute("type")?.includes("mode=display") ? "$$" : "$";
    script.previousElementSibling?.matches(".MathJax, .MathJax_Display, mjx-container") &&
      script.previousElementSibling.remove();
    script.replaceWith(
      element.ownerDocument.createTextNode(`${delimiter}${script.textContent ?? ""}${delimiter}`),
    );
  }
  for (const control of copy.querySelectorAll("script, style, template, button, .MathJax_Preview"))
    control.remove();
  return copy.innerHTML;
}

function text(element: Element | null): string | null {
  return element?.textContent?.trim() || null;
}

function boj(document: Document, url: string): ProblemCapture | null {
  const source = parseJudgeProblem(url);
  const title = text(document.querySelector("#problem_title"));
  const description = document.querySelector("#problem_description");
  if (!source || !title || !description || !description.textContent?.trim()) return null;
  const sections: StatementSection[] = [];
  for (const [id, heading] of [
    ["problem_description", "문제"],
    ["problem_input", "입력"],
    ["problem_output", "출력"],
    ["problem_limit", "제한"],
    ["problem_hint", "힌트"],
  ]) {
    const element = id && document.getElementById(id);
    if (element && element.textContent?.trim())
      sections.push({ title: heading!, html: prose(element) });
  }
  const samples: ProblemCapture["samples"] = [];
  for (const input of document.querySelectorAll('[id^="sample-input-"]')) {
    const id = /^sample-input-(\d+)$/.exec(input.id)?.[1];
    if (!id) continue;
    const output = document.getElementById(`sample-output-${id}`);
    if (!output) return null;
    samples.push({
      input: input.textContent ?? "",
      output: output.textContent ?? "",
      explanationHtml: null,
    });
  }
  const limits = document.querySelectorAll("#problem-info tbody tr:first-child td");
  return {
    sourceUrl: source.sourceUrl,
    title,
    sections,
    limits: { time: text(limits[0] ?? null), memory: text(limits[1] ?? null) },
    samples,
  };
}

function doj(document: Document, url: string): ProblemCapture | null {
  const source = parseJudgeProblem(url);
  const titleElement = document.querySelector(".problem-title");
  const root = titleElement?.closest(".problem-detail-page");
  const article = root?.querySelector(".problem-article");
  const title = text(titleElement);
  const nativeId = /#([1-9]\d*)/.exec(
    root?.querySelector(".problem-heading-number")?.textContent ?? "",
  )?.[1];
  if (
    !source ||
    !root ||
    !article ||
    !title ||
    !nativeId ||
    article.querySelector("template, .page-skeleton-lines")
  )
    return null;
  if (
    /^\d+$/.test(source.problemKey)
      ? source.problemKey !== nativeId
      : source.problemKey !== text(root.querySelector(".problem-title-shortname"))
  )
    return null;
  const sections: StatementSection[] = [];
  for (const section of article.querySelectorAll(":scope > .article-section")) {
    if (section.querySelector(".sample-block")) continue;
    const heading = text(section.querySelector(".article-heading"));
    const content = section.querySelector(":scope > .problem-rich-text, :scope > .table-card");
    if (heading && content && content.textContent?.trim())
      sections.push({ title: heading, html: prose(content) });
  }
  if (!sections.length) return null;
  const samples: ProblemCapture["samples"] = [];
  for (const sample of article.querySelectorAll(".sample-block")) {
    const pair = sample.querySelectorAll(".sample-pair .copyable-code-block .code-block");
    if (!pair[0] || !pair[1]) return null;
    const explanation = sample.querySelector(":scope > .problem-rich-text");
    samples.push({
      input: pair[0].textContent ?? "",
      output: pair[1].textContent ?? "",
      explanationHtml: explanation ? prose(explanation) : null,
    });
  }
  const limitRows = root.querySelectorAll(".problem-language-limit-summary");
  return {
    sourceUrl: `https://doj.kr/ko/problems/${nativeId}`,
    title,
    sections,
    limits: {
      time: text(limitRows[0]?.querySelector("dd") ?? null),
      memory: text(limitRows[1]?.querySelector("dd") ?? null),
    },
    samples,
  };
}

const ADAPTERS: Record<Judge, (document: Document, url: string) => ProblemCapture | null> = {
  boj,
  doj,
};

export function captureDocument(document: Document, url: string): ProblemCapture | null {
  const source = parseJudgeProblem(url);
  return source ? ADAPTERS[source.judge](document, url) : null;
}
