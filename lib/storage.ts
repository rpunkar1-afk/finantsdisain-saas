// Raportite ja dokumentide salvestus. Netlifys Netlify Blobs, arendusarvutis kaust .data/<store>/<id>.
// Kirje avab ainult arvamatu UUID ja see aegub: kontosid lehel ei ole.
import { mkdir, readFile, rm, writeFile } from "fs/promises";
import path from "path";
import { getStore as getBlobStore } from "@netlify/blobs";

export const MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const ROOT = path.join(process.cwd(), ".data");

interface Entry {
  saved_at: number;
  value: unknown;
}

const onNetlify = () =>
  Boolean(process.env.NETLIFY || process.env.NETLIFY_BLOBS_CONTEXT || process.env.AWS_LAMBDA_FUNCTION_NAME);

// Võti tuleb osalt päringust (?id=): UUID kontroll ei lase kaustast välja.
const fileFor = (store: string, key: string) => path.join(ROOT, store, key);

export function getStore(name: string) {
  async function remove(key: string) {
    if (onNetlify()) await getBlobStore(name).delete(key);
    else await rm(fileFor(name, key), { force: true });
  }

  return {
    async setJSON(key: string, value: unknown): Promise<void> {
      if (!UUID.test(key)) throw new Error("Vigane salvestise võti");
      const entry: Entry = { saved_at: Date.now(), value };
      if (onNetlify()) {
        await getBlobStore(name).setJSON(key, entry);
        return;
      }
      const file = fileFor(name, key);
      await mkdir(path.dirname(file), { recursive: true });
      await writeFile(file, JSON.stringify(entry), "utf8");
    },

    async getJSON(key: string): Promise<unknown | null> {
      if (!UUID.test(key)) return null;
      let entry: Entry | null;
      if (onNetlify()) {
        entry = (await getBlobStore(name).get(key, { type: "json" })) as Entry | null;
      } else {
        try {
          entry = JSON.parse(await readFile(fileFor(name, key), "utf8"));
        } catch (err) {
          if ((err as NodeJS.ErrnoException).code === "ENOENT") return null;
          throw err;
        }
      }
      // Vanas vormingus kirjel (ilma saved_at väljata) pole teada vanust: ei väljastata.
      if (!entry || typeof entry.saved_at !== "number") return null;
      if (Date.now() - entry.saved_at > MAX_AGE_MS) {
        await remove(key);
        return null;
      }
      return entry.value;
    },
  };
}
