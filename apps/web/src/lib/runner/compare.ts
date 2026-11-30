/**
 * Judges' usual leniency: trailing spaces on a line and trailing blank lines do not
 * matter, and CRLF equals LF. Everything else must match exactly.
 */
export function sameOutput(actual: string, expected: string): boolean {
  return normalize(actual) === normalize(expected);
}

function normalize(text: string): string {
  const lines = text
    .replace(/\r\n?/g, "\n")
    .split("\n")
    .map((line) => line.trimEnd());
  while (lines.length > 0 && lines.at(-1) === "") lines.pop();
  return lines.join("\n");
}
