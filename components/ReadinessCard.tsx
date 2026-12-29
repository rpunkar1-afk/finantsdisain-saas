import type { KYReadinessResult } from "../lib/ky/readiness";

export const CHECK_LABEL = { ok: "korras", warning: "tähelepanu", blocked: "takistus" } as const;

export default function ReadinessCard({ result }: { result: KYReadinessResult }) {
  const warnings = result.checklist.some((c) => c.status === "warning");
  return (
    <div className="card">
      <h2 style={{ marginTop: 0 }}>
        {!result.overall_ready ? "Ühistu pole veel valmis" : warnings ? "Takistusi pole, mõni asi vajab veel tähelepanu" : "Ühistu näib valmis"}
      </h2>
      <p>
        <span className="outcome-score">{result.score}</span> / 100{" "}
        <span className={`badge risk-${result.risk_level}`}>{result.risk_level} risk</span>
      </p>
      <p className="text-soft">See on eelhinnang. Otsuse teeb pank või toetuse andja.</p>

      <h3>Mida teha edasi</h3>
      <ol className="numbered-steps">
        {result.next_steps.map((step, i) => (
          <li key={i}>{step}</li>
        ))}
      </ol>

      <h3>Kontrollnimekiri</h3>
      {result.checklist.map((item) => (
        <div className="breakdown-row" key={item.id}>
          <span>
            {item.label}
            <br />
            <span className="text-soft">{item.detail}</span>
          </span>
          <span className={`badge status-${item.status}`}>{CHECK_LABEL[item.status]}</span>
        </div>
      ))}
    </div>
  );
}
