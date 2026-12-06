const ARABIC_DIGITS = "٠١٢٣٤٥٦٧٨٩";
/** System UI numerals, as on an iPhone set to Arabic. Never used on message text. */
export function arabicDigits(value: string | number): string {
  return String(value).replace(/[0-9]/g, (d) => ARABIC_DIGITS[Number(d)] ?? d);
}

/** Format JSON HH:MM times; preserve existing labels and already-formatted times. */
export function formatMessageTime(value: string): string {
  const match = /^(.*?)(\d{2}):(\d{2})$/.exec(value);
  if (!match) return arabicDigits(value);
  const hour = Number(match[2]);
  const minute = Number(match[3]);
  if (hour > 23 || minute > 59) return value;
  return arabicDigits(`${match[1] ?? ""}${hour % 12 || 12}:${match[3]} ${hour < 12 ? "ص" : "م"}`);
}

/** 24-hour time, as an iPhone set to 24h shows it: the passcode hint reads «٠٠:٤١» for 0041. */
export function formatMessageTime24(value: string): string {
  const match = /^(.*?)(\d{2}):(\d{2})$/.exec(value);
  if (!match) return arabicDigits(value);
  return arabicDigits(`${match[1] ?? ""}${match[2]}:${match[3]}`);
}

export function currentRiyadhMessageTime(date = new Date()): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Riyadh",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(date);
}
