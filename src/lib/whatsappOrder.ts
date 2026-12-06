import type { ParsedWhatsAppChat } from "@/types/iphone";

// Compare data dates, not just clock times: a yesterday chat outranks an older dated chat.
const months = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
function latest(chat: ParsedWhatsAppChat) {
  const label = chat.days.at(-1)?.label ?? "";
  let day = 1000;
  if (label === "أمس") day = 999;
  else if (label && label !== "اليوم") {
    const match = /^(\d+)\s+(.+)$/.exec(label);
    day = match ? (months.indexOf(match[2] ?? "") + 1) * 32 + Number(match[1]) : 0;
  }
  const time = /^(\d{1,2}):(\d{2})(?:\s*([صم]))?$/.exec(chat.lastTime);
  let hour = Number(time?.[1] ?? 0);
  if (time?.[3]) hour = hour % 12 + (time[3] === "م" ? 12 : 0);
  return day * 1440 + hour * 60 + Number(time?.[2] ?? 0);
}
export function sortWhatsAppChats(chats: readonly ParsedWhatsAppChat[]) {
  return [...chats].sort((a, b) => Number(b.pinned) - Number(a.pinned) || latest(b) - latest(a));
}
