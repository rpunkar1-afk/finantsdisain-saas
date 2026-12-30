// Väljamõeldud näidisväljavõte proovimiseks: 6 kuud, päris andmeid ei ole.
import type { RawParseResult } from "./normalization";

export function demoStatement(now = new Date()): RawParseResult {
  const transactions: RawParseResult["transactions"] = [];
  for (let back = 6; back >= 1; back--) {
    const month = new Date(Date.UTC(now.getFullYear(), now.getMonth() - back, 1)).toISOString().slice(0, 7);
    const add = (day: string, amount: number, description: string) =>
      transactions.push({ date: `${month}-${day}`, amount, description, balance: null });
    add("05", 9200 + (6 - back) * 250, "Müügitulu, näidisklient OÜ");
    add("07", -900, "Üür, büroo");
    add("10", -640, "Liisingumakse");
    add("12", -2900, "Kaubaost, näidistarnija");
    add("18", -1800, "Alltöövõtt");
    add("20", -1200, "EMTA maksud");
    add("25", -260, "Kütus, tankla");
  }
  return { bank: "unknown", account_number: null, currency: "EUR", transactions };
}
