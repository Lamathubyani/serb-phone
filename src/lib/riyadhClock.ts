import { useEffect, useState } from "react";

const RIYADH_TZ = "Asia/Riyadh";

const timeFormatter = new Intl.DateTimeFormat("ar-SA-u-nu-arab", {
  timeZone: RIYADH_TZ,
  hour: "numeric",
  minute: "2-digit",
  hourCycle: "h12",
});

const gregorianFormatter = new Intl.DateTimeFormat("ar-SA-u-ca-gregory-nu-arab", {
  timeZone: RIYADH_TZ,
  weekday: "long",
  day: "numeric",
  month: "long",
});

const hijriFormatter = new Intl.DateTimeFormat("ar-SA-u-ca-islamic-umalqura-nu-arab", {
  timeZone: RIYADH_TZ,
  day: "numeric",
  month: "long",
  year: "numeric",
});

export interface RiyadhClockDisplay {
  timeStr: string;
  gregorianDate: string;
  hijriDate: string;
  day: string;
  weekday: string;
  hour: number;
  minute: number;
  second: number;
}

export function formatRiyadhClock(date: Date): RiyadhClockDisplay {
  const parts = timeFormatter.formatToParts(date);
  const hour = parts.find((p) => p.type === "hour")?.value ?? "";
  const minute = parts.find((p) => p.type === "minute")?.value ?? "";
  const numericParts = new Intl.DateTimeFormat("en-US", {
    timeZone: RIYADH_TZ,
    hour: "numeric",
    minute: "numeric",
    second: "numeric",
    hourCycle: "h23",
  }).formatToParts(date);
  const numeric = (type: string) => Number(numericParts.find((p) => p.type === type)?.value ?? 0);
  return {
    timeStr: `${hour}:${minute}`,
    gregorianDate: gregorianFormatter.format(date),
    hijriDate: hijriFormatter.format(date),
    day: gregorianFormatter.formatToParts(date).find((p) => p.type === "day")?.value ?? "",
    weekday: gregorianFormatter.formatToParts(date).find((p) => p.type === "weekday")?.value ?? "",
    hour: numeric("hour"),
    minute: numeric("minute"),
    second: numeric("second"),
  };
}

export function useRiyadhClock(): RiyadhClockDisplay {
  const [clock, setClock] = useState<RiyadhClockDisplay>({
    timeStr: "",
    gregorianDate: "",
    hijriDate: "",
    day: "",
    weekday: "",
    hour: 0,
    minute: 0,
    second: 0,
  });

  useEffect(() => {
    const update = () => setClock(formatRiyadhClock(new Date()));
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, []);

  return clock;
}
