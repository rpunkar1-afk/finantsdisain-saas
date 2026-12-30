import { addressQueries } from "../../../lib/address/queries";

// Asukoha otsing Maa-ameti In-ADS teenusest (tasuta, lepingut pole vaja).
// Teenusele saadetakse ainult kasutaja kirjutatud asukoht.
async function search(query: string) {
  const res = await fetch(`https://inaadress.maaamet.ee/inaadress/gazetteer?results=8&address=${encodeURIComponent(query)}`, {
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) throw new Error(String(res.status));
  const data = await res.json();
  const places = new Map<string, { label: string; county: string; kov: string; settlement: string }>();
  for (const a of data.addresses ?? []) {
    if (!a.omavalitsus) continue;
    const label = [a.asustusyksus, a.omavalitsus, a.maakond].filter(Boolean).join(", ");
    places.set(label, { label, county: a.maakond, kov: a.omavalitsus, settlement: a.asustusyksus ?? "" });
  }
  return [...places.values()].slice(0, 6);
}

export async function GET(req: Request) {
  const q = new URL(req.url).searchParams.get("q")?.trim() ?? "";
  if (q.length < 2 || q.length > 100) return Response.json({ error: "Kirjuta vähemalt 2 tähte." }, { status: 400 });
  try {
    for (const query of addressQueries(q)) {
      const places = await search(query);
      if (places.length) return Response.json({ places });
    }
    return Response.json({ places: [] });
  } catch {
    return Response.json({ error: "Aadressiteenus ei vasta. Proovi uuesti." }, { status: 502 });
  }
}
