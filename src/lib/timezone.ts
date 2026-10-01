// Зсув часового поясу від UTC у хвилинах на конкретний момент (враховує літній час).
// Потрібен для «локальної доби» студента: серія днів рахується за київським часом, а не UTC.

export function getUtcOffsetMinutes(timeZone: string, at: Date): number {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone, timeZoneName: "longOffset" }).formatToParts(at);
  const name = parts.find((part) => part.type === "timeZoneName")?.value ?? "GMT";
  // Формати: "GMT" (UTC), "GMT+03:00", "GMT-05:30".
  const match = /^GMT(?:([+-])(\d{2}):(\d{2}))?$/.exec(name);
  if (!match || !match[1]) {
    return 0;
  }
  const minutes = Number(match[2]) * 60 + Number(match[3]);
  return match[1] === "-" ? -minutes : minutes;
}
