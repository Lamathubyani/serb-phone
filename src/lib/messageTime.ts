/** Format JSON HH:MM times; preserve existing labels and already-formatted times. */
export function formatMessageTime(value: string): string {
  const match = /^(.*?)(\d{2}):(\d{2})$/.exec(value);
  if (!match) return value;
  const hour = Number(match[2]);
  const minute = Number(match[3]);
  if (hour > 23 || minute > 59) return value;
  return `${match[1] ?? ""}${hour % 12 || 12}:${match[3]} ${hour < 12 ? "ص" : "م"}`;
}

export function currentRiyadhMessageTime(date = new Date()): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Riyadh",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(date);
}
