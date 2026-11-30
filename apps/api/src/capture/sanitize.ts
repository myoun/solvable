import sanitizeHtml from "sanitize-html";
import type { ProblemCapture } from "@solvable/core";

function absoluteUrl(value: string | undefined, sourceUrl: string): string | undefined {
  if (!value) return undefined;
  try {
    const url = new URL(value, sourceUrl);
    if ((url.protocol !== "https:" && url.protocol !== "http:") || url.username || url.password)
      return undefined;
    return url.href;
  } catch {
    return undefined;
  }
}

function cleanHtml(html: string, sourceUrl: string): string {
  return sanitizeHtml(html, {
    allowedTags: [
      "p",
      "div",
      "span",
      "h1",
      "h2",
      "h3",
      "h4",
      "h5",
      "h6",
      "ul",
      "ol",
      "li",
      "blockquote",
      "pre",
      "code",
      "br",
      "hr",
      "strong",
      "b",
      "em",
      "i",
      "u",
      "s",
      "sub",
      "sup",
      "table",
      "caption",
      "colgroup",
      "col",
      "thead",
      "tbody",
      "tfoot",
      "tr",
      "th",
      "td",
      "dl",
      "dt",
      "dd",
      "a",
      "img",
      "figure",
      "figcaption",
    ],
    allowedAttributes: {
      a: ["href", "title", "target", "rel"],
      img: ["src", "alt", "title"],
      td: ["colspan", "rowspan"],
      th: ["colspan", "rowspan", "scope"],
      ol: ["start"],
      li: ["value"],
    },
    allowedSchemes: ["https", "http"],
    allowProtocolRelative: false,
    nonTextTags: [
      "script",
      "style",
      "textarea",
      "option",
      "iframe",
      "object",
      "embed",
      "svg",
      "math",
      "template",
      "noscript",
      "form",
      "button",
      "input",
      "select",
    ],
    transformTags: {
      a: (tagName, attributes) => {
        const href = absoluteUrl(attributes.href, sourceUrl);
        const { href: _href, ...rest } = attributes;
        return {
          tagName,
          attribs: {
            ...rest,
            ...(href ? { href } : {}),
            target: "_blank",
            rel: "noreferrer noopener",
          },
        };
      },
      img: (tagName, attributes) => {
        const src = absoluteUrl(attributes.src, sourceUrl);
        const { src: _src, ...rest } = attributes;
        return { tagName, attribs: { ...rest, ...(src ? { src } : {}) } };
      },
    },
    exclusiveFilter: (frame) => frame.tag === "img" && !frame.attribs.src,
  });
}

export function sanitizeCapture(capture: ProblemCapture): ProblemCapture {
  return {
    ...capture,
    sections: capture.sections.map((section) => ({
      ...section,
      html: cleanHtml(section.html, capture.sourceUrl),
    })),
    samples: capture.samples.map((sample) => ({
      ...sample,
      explanationHtml:
        sample.explanationHtml === null
          ? null
          : cleanHtml(sample.explanationHtml, capture.sourceUrl),
    })),
  };
}
