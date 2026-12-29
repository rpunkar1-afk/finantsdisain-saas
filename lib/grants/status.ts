import type { GrantProgram } from "../../api/grants";

export type ShownStatus = "avatud" | "peagi" | "suletud" | "vajab kontrolli";

const MAX_AGE_DAYS = 14;

// Staatus kuupäevadest. Üle 14 päeva vana infot ei näidata kunagi "avatud" sildiga.
export function shownStatus(g: GrantProgram, now = new Date()): ShownStatus {
  const opens = g.round_opens ? new Date(g.round_opens) : null;
  const closes = g.round_closes ? new Date(g.round_closes.length === 10 ? `${g.round_closes}T23:59:59` : g.round_closes) : null;
  if (closes && now > closes) return "suletud";
  if (!(now.getTime() - new Date(g.last_verified).getTime() <= MAX_AGE_DAYS * 86_400_000)) return "vajab kontrolli";
  if (opens && now < opens) return "peagi";
  return g.status === "closed" ? "suletud" : "avatud";
}
