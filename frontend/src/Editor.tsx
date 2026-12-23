import { useEffect, useRef } from 'react';
import { editor } from 'monaco-editor/esm/vs/editor/editor.api.js';
import 'monaco-editor/esm/vs/basic-languages/javascript/javascript.contribution.js';
import 'monaco-editor/esm/vs/basic-languages/python/python.contribution.js';
import Worker from 'monaco-editor/esm/vs/editor/editor.worker.js?worker';
import type { Snippet } from './api';

self.MonacoEnvironment = { getWorker: () => new Worker() };
editor.defineTheme('ink', {
  base: 'vs-dark',
  inherit: true,
  rules: [
    { token: 'keyword', foreground: 'C69BFF' },
    { token: 'number', foreground: 'F6BA79' },
    { token: 'string', foreground: '86E6BE' },
    { token: 'identifier', foreground: '9BD6FF' },
    { token: 'delimiter', foreground: 'CED7E2' },
  ],
  colors: {
    'editor.background': '#10161E',
    'editorLineNumber.foreground': '#627184',
    'editor.lineHighlightBackground': '#161f2a',
    'editorCursor.foreground': '#63E7C0',
  },
});

export default function Editor({
  code,
  language,
  onChange,
  busy,
}: Snippet & { onChange: (value: string) => void; busy: boolean }) {
  const host = useRef<HTMLDivElement>(null);
  const instance = useRef<editor.IStandaloneCodeEditor | null>(null);

  useEffect(() => {
    const view = editor.create(host.current!, {
      value: code,
      language,
      theme: 'ink',
      automaticLayout: true,
      minimap: { enabled: false },
      fontSize: 15,
      lineHeight: 26,
      fontFamily: 'Consolas, monospace',
      padding: { top: 20 },
      lineNumbersMinChars: 3,
      folding: false,
      scrollBeyondLastLine: false,
      tabSize: 2,
      wordWrap: 'on',
      ariaLabel: 'Source code',
      renderLineHighlight: 'line',
      scrollbar: { alwaysConsumeMouseWheel: false },
    });
    instance.current = view;
    view.onDidChangeModelContent(() => onChange(view.getValue()));
    return () => {
      view.dispose();
      instance.current = null;
    };
  }, [language, onChange]);

  useEffect(() => {
    const view = instance.current;
    if (view && view.getValue() !== code) view.setValue(code);
    view?.updateOptions({ readOnly: busy });
  }, [code, busy]);
  return <div ref={host} className="editor" />;
}
