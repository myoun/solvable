// solved.ac does not resolve the viewer (`me`, `$me`) in third-party problem searches, so the
// owner's handle is written in before the query is sent, and diagnostic offsets are mapped
// back onto the query the owner typed.

const VIEWER_FILTER = /(^|[\s()|&!~-])((?:s@|t@|@|solved_by:|tried_by:)\$?me)(?=$|[\s()|&])/g;

interface Replacement {
  from: number;
  to: number;
  length: number;
}

export interface ViewerQuery {
  query: string;
  /** Maps an offset in `query` back to the matching offset in the original. */
  toOriginal: (offset: number) => number;
}

export function substituteViewer(original: string, handle: string): ViewerQuery {
  const replacements: Replacement[] = [];
  const query = original.replace(
    VIEWER_FILTER,
    (_match, lead: string, filter: string, at: number) => {
      const prefix = filter.replace(/\$?me$/, "");
      const from = at + lead.length + prefix.length;
      replacements.push({ from, to: at + lead.length + filter.length, length: handle.length });
      return `${lead}${prefix}${handle}`;
    },
  );

  return {
    query,
    toOriginal(offset) {
      let shift = 0;
      for (const r of replacements) {
        const start = r.from + shift;
        if (offset < start) break;
        if (offset <= start + r.length) return offset - start <= 0 ? r.from : r.to;
        shift += r.length - (r.to - r.from);
      }
      return offset - shift;
    },
  };
}
