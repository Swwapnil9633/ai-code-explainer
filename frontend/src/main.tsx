import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  History,
  SquareTerminal,
  CodeXml,
  Sparkles,
  Trash2,
  ChevronDown,
  LoaderCircle,
  X,
  Copy,
  Check,
  LockKeyhole,
  FileCode2,
} from 'lucide-react';
import { explain, type Entry, type Language } from './api';
import './style.css';

const Editor = lazy(() => import('./Editor'));
const examples = {
  javascript: `function fibonacci(n) {
  if (n <= 1) {
    return n;
  }

  return fibonacci(n - 1) + fibonacci(n - 2);
}

console.log(fibonacci(6));`,
  python: `def fibonacci(n):
    if n <= 1:
        return n

    return fibonacci(n - 1) + fibonacci(n - 2)


print(fibonacci(6))`,
};

function loadHistory(): Entry[] {
  try {
    const items = JSON.parse(sessionStorage.getItem('explanations') || '[]');
    return Array.isArray(items)
      ? items.filter(
          (item) =>
            (item?.language === 'javascript' || item?.language === 'python') &&
            typeof item.code === 'string' &&
            typeof item.explanation === 'string',
        )
      : [];
  } catch {
    return [];
  }
}

function App() {
  const [language, setLanguage] = useState<Language>('javascript');
  const [code, setCode] = useState(examples.javascript);
  const [history, setHistory] = useState(loadHistory);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const result = history.find(
    (item) => item.language === language && item.code === code,
  );
  const length = Array.from(code).length;
  const tooLong = length > 10000;

  useEffect(() => {
    try {
      sessionStorage.setItem('explanations', JSON.stringify(history));
    } catch {
      /* History remains available in memory when storage is blocked. */
    }
  }, [history]);
  useEffect(() => {
    setError('');
    setCopied(false);
  }, [code, language]);

  async function submit() {
    if (busy || tooLong || !code.trim()) return;
    setBusy(true);
    setError('');
    setCopied(false);
    try {
      const entry = await explain({ language, code });
      setHistory((previous) =>
        [entry, ...previous.filter((item) => item !== result)].slice(0, 30),
      );
    } catch (reason) {
      setError(
        reason instanceof TypeError
          ? 'Cannot connect to the backend. Check your connection and try again.'
          : reason instanceof Error
            ? reason.message
            : 'Please try again.',
      );
    } finally {
      setBusy(false);
    }
  }

  async function copyExplanation() {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result.explanation);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setError(
        'Clipboard unavailable. Select the explanation to copy it manually.',
      );
    }
  }

  return (
    <>
      <header>
        <nav>
          <strong>
            <span className="brand">
              <SquareTerminal />
            </span>
            CodeLens
          </strong>
          <button disabled={busy} onClick={() => dialog.current?.showModal()}>
            <History />
            History {history.length || ''}
          </button>
        </nav>
      </header>
      <main>
        <h1>Code explainer</h1>
        <p>Turn JavaScript or Python into a plain-English explanation.</p>
        <div className="workspace">
          <section>
            <div className="bar">
              <h2>
                <CodeXml />
                Source code
              </h2>
              <label>
                <span className={language}>
                  {language === 'javascript' ? 'JS' : 'Py'}
                </span>
                <select
                  aria-label="Language"
                  disabled={busy}
                  value={language}
                  onChange={(event) => {
                    const next = event.target.value as Language;
                    if (code === examples[language]) setCode(examples[next]);
                    setLanguage(next);
                  }}
                >
                  <option value="javascript">JavaScript</option>
                  <option value="python">Python</option>
                </select>
                <ChevronDown />
              </label>
              <button
                disabled={busy || !code}
                aria-label="Clear code"
                title="Clear code"
                onClick={() => setCode('')}
              >
                <Trash2 />
              </button>
            </div>
            <Suspense fallback={<div className="editor">Loading editor…</div>}>
              <Editor {...{ code, language, busy }} onChange={setCode} />
            </Suspense>
            <footer>
              <span className={tooLong ? 'error' : ''}>
                {tooLong ? 'Limit exceeded · ' : ''}
                {length.toLocaleString('en-US')} / 10,000 chars
              </span>
              <button
                className="primary"
                disabled={busy || tooLong || !code.trim()}
                onClick={submit}
              >
                {busy ? <LoaderCircle className="spin" /> : <Sparkles />}
                {busy ? 'Explaining…' : 'Explain Code'}
              </button>
            </footer>
          </section>
          <section aria-live="polite">
            <div className="bar">
              <h2>
                <Sparkles />
                Explanation
              </h2>
              {result && !busy && (
                <button aria-label="Copy explanation" onClick={copyExplanation}>
                  {copied ? <Check /> : <Copy />}
                </button>
              )}
            </div>
            {error && (
              <p role="alert" className="error">
                {error}
              </p>
            )}
            {busy ? (
              <div className="empty">
                <LoaderCircle className="spin" />
                Reading your code…
              </div>
            ) : result ? (
              <article>{result.explanation}</article>
            ) : (
              !error && (
                <div className="empty">
                  <div className="art" aria-hidden="true">
                    <i />
                    <i />
                    <i>
                      <CodeXml />
                    </i>
                    <Sparkles />
                  </div>
                  <h3>Ready to explain</h3>
                  <p>
                    Enter a snippet and click <b>Explain Code</b> to see how it
                    works.
                  </p>
                </div>
              )
            )}
          </section>
        </div>
        <small>
          <LockKeyhole />
          Code is sent to OpenAI for analysis and never executed. Remove secrets
          before submitting.
        </small>
      </main>
      <dialog ref={dialog} aria-label="Explanation history">
        <div className="bar">
          <h2>
            <History />
            Session history
          </h2>
          <button aria-label="Close" onClick={() => dialog.current?.close()}>
            <X />
          </button>
        </div>
        {!history.length ? (
          <p>Your explanations will appear here during this tab’s session.</p>
        ) : (
          <>
            {history.map((entry, index) => (
              <button
                className="entry"
                key={index}
                onClick={() => {
                  setCode(entry.code);
                  setLanguage(entry.language);
                  setError('');
                  dialog.current?.close();
                }}
              >
                <FileCode2 />
                {entry.language}
                <code>{entry.code.trim().split('\n')[0]}</code>
              </button>
            ))}
            <button
              onClick={() => {
                setHistory([]);
                setError('');
              }}
            >
              <Trash2 />
              Clear history
            </button>
          </>
        )}
      </dialog>
    </>
  );
}

createRoot(document.getElementById('root')!).render(<App />);
