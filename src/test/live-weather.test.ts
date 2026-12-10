import { describe, expect, it } from "vitest";
import { describeCode, parseWeather } from "@/lib/liveWeather";

describe("Live weather", () => {
  it("maps WMO codes to Arabic labels, with night and wind cases", () => {
    expect(describeCode(0, true)).toEqual({ kind: "sun", label: "صافٍ" });
    expect(describeCode(0, false).kind).toBe("moon");
    expect(describeCode(63).label).toBe("أمطار");
    expect(describeCode(95).kind).toBe("storm");
    expect(describeCode(1, true, 35)).toEqual({ kind: "wind", label: "رياح نشطة" });
  });

  it("reads an Open-Meteo response: rounds values and starts hours at the current one", () => {
    const hours = Array.from(
      { length: 48 },
      (_, i) => `2026-12-${i < 24 ? "11" : "12"}T${String(i % 24).padStart(2, "0")}:00`,
    );
    const weather = parseWeather({
      current: {
        time: "2026-12-11T02:15",
        temperature_2m: 8.4,
        relative_humidity_2m: 39,
        apparent_temperature: 4.9,
        is_day: 0,
        weather_code: 3,
        wind_speed_10m: 5.1,
        uv_index: 0,
      },
      hourly: {
        time: hours,
        temperature_2m: hours.map((_, i) => i),
        weather_code: hours.map(() => 0),
        is_day: hours.map(() => 0),
      },
      daily: {
        time: ["2026-12-11", "2026-12-12"],
        weather_code: [3, 0],
        temperature_2m_max: [17, 20.1],
        temperature_2m_min: [7.2, 8.9],
      },
    });
    expect(weather.temp).toBe(8);
    expect(weather.feelsLike).toBe(5);
    expect(weather.label).toBe("غائم");
    expect(weather.hours[0]).toEqual({ hour: 2, temp: 2, kind: "moon" });
    expect(weather.hours).toHaveLength(12);
    expect(weather.days[0]).toEqual({ date: "2026-12-11", min: 7, max: 17, kind: "cloud" });
  });
});
