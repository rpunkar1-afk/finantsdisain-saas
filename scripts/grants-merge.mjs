// Jagab automaatkontrolli tulemuse kaheks, et kuupäevad ei jääks ülevaatust ootama:
// safe  = muutusteta kirjete uus kontrollikuupäev (läheb otse main-harusse)
// proposed = lisaks sisulised muudatused (lähevad PR-i)
const DATES = ['last_verified', 'checked_via'];

export function splitUpdate(current, checked) {
  const changed = [];
  const safe = [];
  const proposed = [];
  current.forEach((grant, i) => {
    // Puuduv väli mudeli vastuses ei kustuta olemasolevat.
    const next = checked[i] ? { ...grant, ...checked[i], id: grant.id, source_url: grant.source_url } : grant;
    const keys = Object.keys(next).filter((k) => !DATES.includes(k) && JSON.stringify(grant[k]) !== JSON.stringify(next[k]));
    proposed.push(next);
    safe.push(keys.length ? grant : next);
    if (keys.length) changed.push({ grant, next, keys });
  });
  return { safe, proposed, changed };
}
