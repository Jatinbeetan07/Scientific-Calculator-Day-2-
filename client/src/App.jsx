import { useEffect, useRef, useState } from "react";

const keyRows = [
  [
    { label: "sin", insert: "sin(", kind: "function" },
    { label: "cos", insert: "cos(", kind: "function" },
    { label: "tan", insert: "tan(", kind: "function" },
    { label: "(", insert: "(", kind: "function" },
    { label: ")", insert: ")", kind: "function" },
    { label: "AC", action: "clear", kind: "utility" },
    { label: "⌫", action: "backspace", kind: "utility" }
  ],
  [
    { label: "sin⁻¹", insert: "asin(", kind: "function" },
    { label: "cos⁻¹", insert: "acos(", kind: "function" },
    { label: "tan⁻¹", insert: "atan(", kind: "function" },
    { label: "√", insert: "sqrt(", kind: "function" },
    { label: "x²", insert: "^2", kind: "function" },
    { label: "log", insert: "log(", kind: "function" },
    { label: "ln", insert: "ln(", kind: "function" }
  ],
  [
    { label: "7", insert: "7", kind: "number" },
    { label: "8", insert: "8", kind: "number" },
    { label: "9", insert: "9", kind: "number" },
    { label: "÷", insert: "/", kind: "operator" },
    { label: "π", insert: "pi", kind: "function" },
    { label: "log₁₀", insert: "log10(", kind: "function" },
    { label: "e", insert: "e", kind: "function" }
  ],
  [
    { label: "4", insert: "4", kind: "number" },
    { label: "5", insert: "5", kind: "number" },
    { label: "6", insert: "6", kind: "number" },
    { label: "×", insert: "*", kind: "operator" },
    { label: "xʸ", insert: "^", kind: "function" },
    { label: "∛", insert: "cbrt(", kind: "function" },
    { label: "!", insert: "!", kind: "function" }
  ],
  [
    { label: "1", insert: "1", kind: "number" },
    { label: "2", insert: "2", kind: "number" },
    { label: "3", insert: "3", kind: "number" },
    { label: "−", insert: "-", kind: "operator" },
    { label: "abs", insert: "abs(", kind: "function" },
    { label: "exp", insert: "exp(", kind: "function" },
    { label: "fact", insert: "fact(", kind: "function" }
  ],
  [
    { label: "0", insert: "0", kind: "number", wide: true },
    { label: ".", insert: ".", kind: "number" },
    { label: "Ans", action: "answer", kind: "function" },
    { label: "+", insert: "+", kind: "operator" },
    { label: "=", action: "calculate", kind: "equals" }
  ]
];

function formatResult(value) {
  if (!Number.isFinite(value)) return String(value);
  return Number(value.toPrecision(12)).toString();
}

function formatTime(value) {
  return new Intl.DateTimeFormat(undefined, {
    hour: "numeric",
    minute: "2-digit"
  }).format(new Date(value));
}

export default function App() {
  const [expression, setExpression] = useState("");
  const [angleUnit, setAngleUnit] = useState("DEG");
  const [history, setHistory] = useState([]);
  const [historyError, setHistoryError] = useState("");
  const [historyAvailable, setHistoryAvailable] = useState(false);
  const [answer, setAnswer] = useState(null);
  const [lastAnswer, setLastAnswer] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const inputRef = useRef(null);

  async function loadHistory() {
    try {
      const response = await fetch("/api/history");
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || "Could not load history.");
      setHistory(body.history);
      setHistoryError("");
      setHistoryAvailable(true);
    } catch (loadError) {
      setHistoryError(loadError.message);
      setHistoryAvailable(false);
    }
  }

  useEffect(() => {
    loadHistory();
  }, []);

  function insert(value) {
    if (busy) return;
    setExpression((current) => current + value);
    setError("");
    setAnswer(null);
    inputRef.current?.focus();
  }

  function handleKey(key) {
    if (key.action === "clear") {
      setExpression("");
      setAnswer(null);
      setError("");
      return;
    }
    if (key.action === "backspace") {
      setExpression((current) => current.slice(0, -1));
      setAnswer(null);
      setError("");
      return;
    }
    if (key.action === "answer") {
      if (lastAnswer === null) {
        setError("Calculate a result first to use Ans.");
        return;
      }
      insert(formatResult(lastAnswer));
      return;
    }
    if (key.action === "calculate") {
      calculate();
      return;
    }
    insert(key.insert);
  }

  async function calculate(event) {
    event?.preventDefault();
    if (busy || !expression.trim()) return;

    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/calculate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ expression, angleUnit })
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || "Calculation failed.");
      setAnswer(body.result);
      setLastAnswer(body.result);
      setExpression(formatResult(body.result));
      await loadHistory();
    } catch (calculationError) {
      setError(calculationError.message);
    } finally {
      setBusy(false);
    }
  }

  function onInputKeyDown(event) {
    if (event.key === "Enter") calculate(event);
    if (event.key === "Escape") {
      setExpression("");
      setAnswer(null);
      setError("");
    }
  }

  function restore(item) {
    setExpression(item.expression);
    setAngleUnit(item.angleUnit);
    setAnswer(item.result);
    setLastAnswer(item.result);
    setError("");
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="Orbit calculator home">
          <span className="brand-mark" aria-hidden="true">◉</span>
          <span>orbit<span className="brand-accent">.</span></span>
        </a>
        <span className="topbar-caption">SCIENTIFIC CALCULATOR</span>
        <span className={`connection-indicator${historyAvailable ? "" : " offline"}`}>
          <i /> {historyAvailable ? "MONGODB HISTORY" : "HISTORY OFFLINE"}
        </span>
      </header>

      <section className="workspace">
        <div className="calculator-column">
          <div className="eyebrow"><span>01</span> CALCULATOR</div>
          <div className="calculator-card">
            <div className="display-panel">
              <div className="display-toolbar">
                <span>EXPRESSION</span>
                <div className="angle-toggle" aria-label="Angle unit">
                  <button
                    className={angleUnit === "DEG" ? "selected" : ""}
                    onClick={() => setAngleUnit("DEG")}
                    type="button"
                  >DEG</button>
                  <button
                    className={angleUnit === "RAD" ? "selected" : ""}
                    onClick={() => setAngleUnit("RAD")}
                    type="button"
                  >RAD</button>
                </div>
              </div>
              <form onSubmit={calculate}>
                <input
                  aria-label="Calculator expression"
                  autoComplete="off"
                  autoCapitalize="off"
                  spellCheck="false"
                  ref={inputRef}
                  value={expression}
                  onChange={(event) => {
                    setExpression(event.target.value);
                    setAnswer(null);
                    setError("");
                  }}
                  onKeyDown={onInputKeyDown}
                  placeholder="Enter an expression"
                />
              </form>
              <div className={`result-line ${error ? "has-error" : ""}`} aria-live="polite">
                <span>{error || (busy ? "Calculating…" : answer === null ? "Ready when you are" : "RESULT")}</span>
                {answer !== null && !error && !busy && <strong>{formatResult(answer)}</strong>}
              </div>
              <p className="syntax-hint">Try <code>log(64, 2)</code> or <code>sin(30)</code></p>
            </div>

            <div className="keypad" aria-label="Calculator keypad">
              {keyRows.flatMap((row, rowIndex) =>
                row.map((key, keyIndex) => (
                  <button
                    className={`key key-${key.kind}${key.wide ? " key-wide" : ""}`}
                    key={`${rowIndex}-${keyIndex}`}
                    type="button"
                    onClick={() => handleKey(key)}
                    disabled={busy}
                    aria-label={key.label === "⌫" ? "Backspace" : key.label}
                  >
                    {key.label}
                  </button>
                ))
              )}
            </div>
            <div className="card-footer">
              <span><kbd>Enter</kbd> calculate</span>
              <span><kbd>Esc</kbd> clear</span>
            </div>
          </div>
        </div>

        <aside className="history-column">
          <div className="eyebrow"><span>02</span> RECENT ACTIVITY</div>
          <div className="history-card">
            <div className="history-heading">
              <div>
                <h2>History</h2>
                <p>Your calculations, saved</p>
              </div>
              <span className="history-count">{history.length.toString().padStart(2, "0")}</span>
            </div>
            {history.length ? (
              <ol className="history-list">
                {history.map((item) => (
                  <li key={item._id}>
                    <button className="history-item" onClick={() => restore(item)} type="button">
                      <span className="history-expression">{item.expression}</span>
                      <span className="history-result">{formatResult(item.result)}</span>
                      <span className="history-meta">
                        <span>{item.angleUnit}</span>
                        <span>{formatTime(item.createdAt)}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ol>
            ) : (
              <div className="empty-history">
                <span className="empty-icon">∑</span>
                <strong>{historyError ? "History unavailable" : "No calculations yet"}</strong>
                <p>{historyError || "Your recent results will show up here."}</p>
              </div>
            )}
            <div className={`history-footer${historyAvailable ? "" : " offline"}`}>
              <span className={`live-dot${historyAvailable ? "" : " offline"}`} />
              {historyAvailable ? "PERSISTED IN MONGODB" : "MONGODB UNAVAILABLE"}
            </div>
          </div>

          <div className="functions-note">
            <span className="note-icon">✳</span>
            <div>
              <strong>Any-base logarithms</strong>
              <p>Use <code>log(value, base)</code> for any positive value and valid base.</p>
            </div>
          </div>
        </aside>
      </section>

      <footer className="page-footer">
        <span>BUILT FOR THE CURIOUS</span>
        <span>PRECISION MEETS POSSIBILITY <b>✳</b></span>
      </footer>
    </main>
  );
}
