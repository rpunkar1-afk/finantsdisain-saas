// Inimene kirjutab "Kose vallas, Ardu alevus", aadressiteenus tunneb "Ardu" ja "Kose vald".
// Tagastab päringud, mida järjest proovida, kuni üks annab vastuse.
const FORMS: Record<string, string> = {
  vallas: "vald", valla: "vald",
  linnas: "linn", külas: "küla",
  maakonnas: "maakond", maakonna: "maakond",
  alevikus: "alevik", alevus: "alevik", alevis: "alevik", alev: "alevik",
};
const GENERIC = new Set(["vald", "linn", "küla", "alevik", "maakond"]);

const words = (s: string) => s.toLowerCase().split(/[\s,]+/).filter(Boolean).map((w) => FORMS[w] ?? w);

export function addressQueries(input: string): string[] {
  const all = words(input);
  const names = all.filter((w) => !GENERIC.has(w));
  // Viimane komaga eraldatud osa on tavaliselt kõige täpsem koht.
  const parts = input.split(",").reverse().map((p) => words(p).filter((w) => !GENERIC.has(w)).join(" "));
  return [...new Set([input.trim(), all.join(" "), names.join(" "), ...parts])].filter((q) => q.length >= 2).slice(0, 5);
}
