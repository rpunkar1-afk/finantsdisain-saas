// Lokaalne asendus Netlify Blobs'ile: iga salvestis on fail kaustas .data/<store>/<id>.
// Sama liides (get / set / setJSON), et endpointid ei peaks muutuma.
import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";

const ROOT = path.join(process.cwd(), ".data");

// Võti tuleb osalt päringust (?id=), seega ei tohi see kaustast välja viia.
function fileFor(store: string, key: string): string | null {
  return /^[A-Za-z0-9_-]{1,100}$/.test(key) ? path.join(ROOT, store, key) : null;
}

export function getStore(name: string) {
  async function set(key: string, value: string, _options?: { metadata?: unknown }) {
    const file = fileFor(name, key);
    if (!file) throw new Error("Vigane salvestise võti");
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, value, "utf8");
  }

  return {
    set,
    setJSON: (key: string, value: unknown, options?: { metadata?: unknown }) => set(key, JSON.stringify(value), options),
    async get(key: string, options?: { type?: "json" | "text" }): Promise<any> {
      const file = fileFor(name, key);
      if (!file) return null;
      let raw: string;
      try {
        raw = await readFile(file, "utf8");
      } catch (err) {
        if ((err as NodeJS.ErrnoException).code === "ENOENT") return null;
        throw err;
      }
      return options?.type === "json" ? JSON.parse(raw) : raw;
    },
  };
}
