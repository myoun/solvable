import { useEffect, useLayoutEffect, useRef } from "react";
import { defaultKeymap, history, historyKeymap, indentWithTab } from "@codemirror/commands";
import { python } from "@codemirror/lang-python";
import {
  bracketMatching,
  HighlightStyle,
  indentOnInput,
  syntaxHighlighting,
} from "@codemirror/language";
import { EditorState } from "@codemirror/state";
import {
  drawSelection,
  EditorView,
  highlightActiveLine,
  highlightActiveLineGutter,
  keymap,
  lineNumbers,
} from "@codemirror/view";
import { tags as t } from "@lezer/highlight";

// Colors come from the theme tokens, so light and dark switch without rebuilding the editor.
const theme = EditorView.theme({
  "&": {
    height: "100%",
    color: "var(--color-editor-fg)",
    backgroundColor: "var(--color-editor-bg)",
    fontSize: "var(--text-md)",
  },
  ".cm-scroller": { fontFamily: "var(--font-mono)", lineHeight: "1.6" },
  ".cm-content": { caretColor: "var(--color-editor-cursor)" },
  ".cm-cursor": { borderLeftColor: "var(--color-editor-cursor)" },
  ".cm-gutters": {
    color: "var(--color-editor-gutter)",
    backgroundColor: "var(--color-editor-bg)",
    border: "none",
  },
  ".cm-activeLine, .cm-activeLineGutter": { backgroundColor: "var(--color-editor-active-line)" },
  "&.cm-focused .cm-selectionBackground, .cm-selectionBackground": {
    backgroundColor: "var(--color-editor-selection) !important",
  },
  "&.cm-focused": { outline: "none" },
});

const highlight = HighlightStyle.define([
  { tag: t.comment, color: "var(--syntax-comment)", fontStyle: "italic" },
  { tag: [t.keyword, t.operatorKeyword, t.controlKeyword], color: "var(--syntax-keyword)" },
  {
    tag: [t.function(t.variableName), t.function(t.propertyName)],
    color: "var(--syntax-function)",
  },
  { tag: [t.string, t.special(t.string)], color: "var(--syntax-string)" },
  { tag: t.number, color: "var(--syntax-number)" },
  { tag: [t.bool, t.null], color: "var(--syntax-boolean)" },
  { tag: [t.typeName, t.className], color: "var(--syntax-type)" },
  { tag: t.propertyName, color: "var(--syntax-property)" },
  { tag: t.operator, color: "var(--syntax-operator)" },
  { tag: t.punctuation, color: "var(--syntax-punctuation)" },
  { tag: t.invalid, color: "var(--syntax-invalid)" },
]);

interface CodeEditorProps {
  value: string;
  onChange: (value: string) => void;
  /** Accessible name of the editing area. */
  label: string;
  /** Called on Ctrl/Cmd+Enter. */
  onRun?: () => void;
}

/** A Python CodeMirror editor. The initial value is read once; later edits flow out only. */
export function CodeEditor({ value, onChange, label, onRun }: CodeEditorProps) {
  const host = useRef<HTMLDivElement>(null);
  const changed = useRef(onChange);
  const run = useRef(onRun);
  useLayoutEffect(() => {
    changed.current = onChange;
    run.current = onRun;
  });

  useEffect(() => {
    const view = new EditorView({
      parent: host.current!,
      state: EditorState.create({
        doc: value,
        extensions: [
          lineNumbers(),
          highlightActiveLineGutter(),
          highlightActiveLine(),
          drawSelection(),
          history(),
          indentOnInput(),
          bracketMatching(),
          python(),
          syntaxHighlighting(highlight),
          keymap.of([
            {
              key: "Mod-Enter",
              run: () => {
                run.current?.();
                return run.current !== undefined;
              },
            },
            indentWithTab,
            ...defaultKeymap,
            ...historyKeymap,
          ]),
          EditorView.contentAttributes.of({ "aria-label": label }),
          EditorView.updateListener.of((update) => {
            if (update.docChanged) changed.current(update.state.doc.toString());
          }),
          theme,
        ],
      }),
    });
    return () => view.destroy();
    // The editor owns its document after mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <div ref={host} style={{ height: "100%" }} />;
}
