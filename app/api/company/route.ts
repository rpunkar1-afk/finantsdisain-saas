// Ettevõtte andmed registrikoodi järgi, kohalikust EMTA avaandmete failist.
// Fail: .data/emta/tasutud_maksud.csv (laadi või uuenda: node scripts/update-emta.mjs)
import { createReadStream } from "node:fs";
import { access } from "node:fs/promises";
import path from "node:path";
import { createInterface } from "node:readline";
import { parseLine, toCompany } from "../../../lib/company/emta";

export async function GET(req: Request) {
  const code = new URL(req.url).searchParams.get("code")?.trim() ?? "";
  if (!/^\d{8}$/.test(code)) return Response.json({ error: "Registrikoodis on 8 numbrit." }, { status: 400 });

  const file = path.join(process.cwd(), ".data", "emta", "tasutud_maksud.csv");
  try {
    await access(file);
  } catch {
    return Response.json({ error: "EMTA andmefail puudub. Täida väljad käsitsi." }, { status: 503 });
  }

  const rows: string[][] = [];
  const needle = `,${code},`;
  for await (const line of createInterface({ input: createReadStream(file, "utf8"), crlfDelay: Infinity })) {
    if (!line.includes(needle)) continue;
    const row = parseLine(line);
    if (row[1] === code) rows.push(row);
  }
  const company = toCompany(rows);
  if (!company) return Response.json({ error: "Selle koodiga ettevõtet failis pole. Täida väljad käsitsi." }, { status: 404 });
  return Response.json({ company });
}
