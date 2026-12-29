import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { UNKNOWN, display, nextQuestion, parse, questions, resolveResult, type Answers, type Result } from "../lib/chat/flow";
import { shownStatus } from "../lib/grants/status";

const STORAGE_KEY = "finantsdisain_chat_v1";
const VKE_KEY = "finantsdisain_vke_v1";

async function call(url: string, body?: unknown) {
  const res = await fetch(
    url,
    body === undefined ? undefined : { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) },
  );
  if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || `Päring ebaõnnestus (${res.status})`);
  return res.json();
}

export default function PeeterChat() {
  const [answers, setAnswers] = useState<Answers>({});
  const [editing, setEditing] = useState<string | null>(null);
  const [text, setText] = useState("");
  const [note, setNote] = useState<string | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [failure, setFailure] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [restored, setRestored] = useState(false);
  const [wide, setWide] = useState(true);
  const now = useRef<HTMLDivElement>(null);
  const moved = useRef(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
      if (saved) setAnswers(saved);
    } catch {}
    setWide(window.matchMedia("(min-width: 800px)").matches);
    setRestored(true);
  }, []);
  useEffect(() => {
    if (!restored) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(answers));
    } catch {}
  }, [answers, restored]);

  const list = questions(answers);
  const current = (editing && list.find((q) => q.id === editing)) || nextQuestion(answers);
  const done = restored && !current;

  useEffect(() => {
    setResult(null);
    setFailure(null);
    if (!done) return;
    let stale = false;
    resolveResult(answers, call, shownStatus)
      .then((r) => {
        if (stale) return;
        setResult(r);
        // Sama tulemus avaneb täisvaates, kust saab raporti koostada.
        if (r.ky) {
          try {
            localStorage.setItem("finantsdisain_ky_v1", JSON.stringify(r.ky));
          } catch {}
        }
        if (r.vke) {
          try {
            localStorage.setItem(
              VKE_KEY,
              JSON.stringify({
                step: 3,
                form: { entity_name: "", cash: "", payments: "", ...r.vke.form },
                statement: null,
                source: "käsitsi",
                result: { score: r.vke.score, actions: r.vke.actions, grants: r.vke.grants },
              }),
            );
          } catch {}
        }
      })
      .catch((err) => !stale && setFailure(err instanceof TypeError ? "ühendus puudub" : err.message));
    return () => {
      stale = true;
    };
  }, [done, answers, attempt]);

  // Telefonis peab uus küsimus näha olema.
  useEffect(() => {
    if (!moved.current) return;
    now.current?.scrollIntoView({ block: "nearest" });
    now.current?.querySelector<HTMLElement>("[data-focus]")?.focus({ preventScroll: true });
  }, [current?.id, result, failure]);

  function answer(id: string, value: string) {
    moved.current = true;
    setAnswers((a) => ({ ...a, [id]: value }));
    setEditing(null);
    setText("");
    setNote(null);
  }

  function send(e: React.FormEvent) {
    e.preventDefault();
    if (!current) return;
    const parsed = parse(current, text);
    if ("error" in parsed) setNote(parsed.error);
    else answer(current.id, parsed.value);
  }

  function edit(id: string) {
    moved.current = true;
    setEditing(id);
    setText("");
    setNote(null);
  }

  function reset() {
    if (!window.confirm("Kustutan selle vestluse ja alustan uuesti?")) return;
    setAnswers({});
    setEditing(null);
    setNote(null);
  }

  if (!restored) return <p className="text-soft">Laen vestlust…</p>;

  const answered = list.filter((q) => q.id in answers);

  return (
    <div className="chat">
      <div className="card talk">
        {answered.filter((q) => q.id !== current?.id).map((q) => (
          <div className="turn" key={q.id}>
            <p className="turn-q">{q.text}</p>
            <p className="turn-a">{display(q, answers[q.id])}</p>
          </div>
        ))}

        <div ref={now} aria-live="polite">
          {current && (
            <>
              <h2 className="question" tabIndex={-1} data-focus>{current.text}</h2>
              {current.help && <p className="text-soft">{current.help}</p>}
              <div className="answers">
                {current.options?.map((o) => (
                  <button type="button" className="answer" key={o.value} onClick={() => answer(current.id, o.value)}>
                    {o.label}
                  </button>
                ))}
                {current.unknown && (
                  <button type="button" className="answer" onClick={() => answer(current.id, UNKNOWN)}>
                    {current.unknown}
                  </button>
                )}
              </div>
              <form className="reply" onSubmit={send} noValidate>
                <label htmlFor="reply">{current.number ? `Sinu vastus (${current.number.unit})` : "Või kirjuta oma sõnadega"}</label>
                <div>
                  <input
                    id="reply"
                    value={text}
                    inputMode={current.number && !current.unknown ? "decimal" : "text"}
                    autoComplete="off"
                    onChange={(e) => setText(e.target.value)}
                    aria-invalid={!!note}
                    aria-describedby="reply-note"
                  />
                  <button type="submit" className="button">Saada</button>
                </div>
                <p id="reply-note" className="field-error">{note}</p>
              </form>
            </>
          )}

          {done && !result && !failure && <p className="text-soft">Koostan tulemust…</p>}
          {done && failure && (
            <div className="error-box" role="alert">
              <p>Tulemust ei õnnestunud koostada: {failure}. Sinu vastused on alles.</p>
              <button type="button" className="button" data-focus onClick={() => setAttempt((n) => n + 1)}>
                Proovi uuesti
              </button>
            </div>
          )}
          {done && result && (
            <section className="outcome">
              <h2 tabIndex={-1} data-focus>{result.title}</h2>
              {result.score !== undefined && (
                <p>
                  <span className="outcome-score">{result.score}</span> / 100{" "}
                  <span className={`badge risk-${result.risk}`}>{result.risk} risk</span>
                </p>
              )}
              <p>{result.text}</p>
              <ul>{result.steps.map((s, i) => <li key={i}>{s}</li>)}</ul>
              <div className="answers">
                {result.links.map((l) =>
                  l.external ? (
                    <a key={l.href + l.label} className="button secondary" href={l.href} target="_blank" rel="noreferrer">{l.label}</a>
                  ) : (
                    <Link key={l.href} className="button" href={l.href}>{l.label}</Link>
                  ),
                )}
              </div>
            </section>
          )}
        </div>
      </div>

      <details className="sheet file" open={wide} onToggle={(e) => setWide(e.currentTarget.open)}>
        <summary>
          Sinu toimik{answered.length > 0 && ` · ${answered.length}/${list.length}`}
        </summary>
        <ul>
          {list.map((q) => (
            <li key={q.id} className={q.id === current?.id ? "active" : ""}>
              <span>
                <small>{q.label}</small>
                {q.id in answers ? <strong>{display(q, answers[q.id])}</strong> : <em>puudu</em>}
              </span>
              {q.id in answers && (
                <button type="button" onClick={() => edit(q.id)} aria-label={`Muuda: ${q.label}`}>Muuda</button>
              )}
            </li>
          ))}
        </ul>
        {answered.length > 0 && (
          <button type="button" className="button secondary" onClick={reset}>Alusta uuesti</button>
        )}
      </details>
    </div>
  );
}
