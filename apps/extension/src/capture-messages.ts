import { parseJudgeProblem, parseProblemCapture, type ProblemCapture } from "@solvable/core";

export function captureFromSender(
  value: unknown,
  sender: chrome.runtime.MessageSender,
  extensionId: string,
): ProblemCapture | null {
  if (
    sender.id !== extensionId ||
    sender.frameId !== 0 ||
    sender.tab?.id === undefined ||
    !sender.url
  )
    return null;
  if (typeof value !== "object" || value === null || !("capture" in value)) return null;
  const capture = parseProblemCapture(value.capture);
  const page = parseJudgeProblem(sender.url);
  const source = capture && parseJudgeProblem(capture.sourceUrl);
  if (!capture || !page || !source || source.judge !== page.judge) return null;
  if (
    source.problemKey !== page.problemKey &&
    !(page.judge === "doj" && !/^\d+$/.test(page.problemKey) && /^\d+$/.test(source.problemKey))
  )
    return null;
  return capture;
}
