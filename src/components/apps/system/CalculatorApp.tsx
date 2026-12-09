import { useState } from "react";
import { arabicDigits } from "@/lib/messageTime";
import { Tap, type SystemAppProps } from "./kit";

type Op = "+" | "−" | "×" | "÷";
interface CalcState {
  display: string;
  stored: number | null;
  op: Op | null;
  fresh: boolean;
  lastOp: { op: Op; value: number } | null;
  /** After "%" the shown value is a real operand, but the next digit starts a new number. */
  pct?: boolean;
}
const INITIAL: CalcState = { display: "0", stored: null, op: null, fresh: true, lastOp: null };

export function compute(a: number, b: number, op: Op): number {
  if (op === "+") return a + b;
  if (op === "−") return a - b;
  if (op === "×") return a * b;
  return b === 0 ? NaN : a / b;
}
function format(n: number): string {
  if (!Number.isFinite(n)) return "خطأ";
  const rounded = Number.parseFloat(n.toPrecision(12));
  if (Math.abs(rounded) >= 1e12 || (Math.abs(rounded) < 1e-9 && rounded !== 0)) return rounded.toExponential(5);
  return String(rounded);
}

/** Pure iOS-style calculator reducer (immediate execution, repeated "=" re-applies the last operation). */
export function press(state: CalcState, key: string): CalcState {
  const value = Number.parseFloat(state.display);
  if (/^\d$/.test(key)) {
    if (state.fresh || state.pct || state.display === "0") return { ...state, display: key, fresh: false, pct: false };
    if (state.display.replace(/[-.]/g, "").length >= 9) return state;
    return { ...state, display: state.display + key };
  }
  switch (key) {
    case ".":
      if (state.fresh || state.pct) return { ...state, display: "0.", fresh: false, pct: false };
      return state.display.includes(".") ? state : { ...state, display: `${state.display}.` };
    case "AC":
      return INITIAL;
    case "C":
      return { ...state, display: "0", fresh: true };
    case "±":
      return { ...state, display: state.display.startsWith("-") ? state.display.slice(1) : state.display === "0" ? "0" : `-${state.display}` };
    case "%":
      return { ...state, display: format(state.stored !== null && (state.op === "+" || state.op === "−") ? (state.stored * value) / 100 : value / 100), fresh: false, pct: true };
    case "=": {
      if (state.op && state.stored !== null) {
        const b = state.fresh ? state.stored : value;
        const result = compute(state.stored, b, state.op);
        return { display: format(result), stored: null, op: null, fresh: true, lastOp: { op: state.op, value: b } };
      }
      if (state.lastOp) return { ...state, display: format(compute(value, state.lastOp.value, state.lastOp.op)), fresh: true };
      return { ...state, fresh: true };
    }
    case "+":
    case "−":
    case "×":
    case "÷": {
      if (state.op && state.stored !== null && !state.fresh) {
        const result = compute(state.stored, value, state.op);
        return { display: format(result), stored: result, op: key, fresh: true, lastOp: null };
      }
      return { ...state, stored: value, op: key, fresh: true, lastOp: null, pct: false };
    }
    default:
      return state;
  }
}

export function CalculatorApp(_: SystemAppProps) {
  const [state, setState] = useState(INITIAL);
  const hit = (key: string) => setState((s) => press(s, key));
  const clearKey = state.display !== "0" && !state.fresh ? "C" : "AC";
  const shown = state.display === "خطأ" || state.display === "NaN" ? "خطأ" : arabicDigits(
    state.display.replace(/^(-?)(\d+)/, (_, sign: string, int: string) => sign + Number(int).toLocaleString("en-US")).replace(/,/g, "٬").replace(".", "٫"),
  );
  const rows: { key: string; label?: string; tone: "fn" | "op" | "num"; wide?: boolean }[][] = [
    [{ key: clearKey, tone: "fn" }, { key: "±", label: "⁺∕₋", tone: "fn" }, { key: "%", tone: "fn" }, { key: "÷", tone: "op" }],
    [{ key: "7", tone: "num" }, { key: "8", tone: "num" }, { key: "9", tone: "num" }, { key: "×", tone: "op" }],
    [{ key: "4", tone: "num" }, { key: "5", tone: "num" }, { key: "6", tone: "num" }, { key: "−", tone: "op" }],
    [{ key: "1", tone: "num" }, { key: "2", tone: "num" }, { key: "3", tone: "num" }, { key: "+", tone: "op" }],
    [{ key: "0", tone: "num", wide: true }, { key: ".", label: "٫", tone: "num" }, { key: "=", tone: "op" }],
  ];
  return (
    <div dir="ltr" data-testid="calculator-app" className="phone-safe-screen flex h-full w-full flex-col justify-end bg-hardware px-4 pb-4 text-icon-paper">
      <output
        data-testid="calc-display"
        aria-live="polite"
        className="font-display mb-3 block truncate px-2 text-right font-light tabular-nums"
        style={{ fontSize: shown.length > 9 ? 52 : shown.length > 7 ? 64 : 82 }}
      >
        {shown}
      </output>
      <div className="grid grid-cols-4 gap-3">
        {rows.flat().map(({ key, label, tone, wide }) => (
          <Tap
            key={key}
            aria-label={key}
            aria-pressed={tone === "op" && state.op === key && state.fresh ? true : undefined}
            onClick={() => hit(key)}
            className={`aspect-square rounded-full text-[32px] font-normal transition-colors ${wide ? "col-span-2 aspect-auto justify-start px-8" : ""} ${
              tone === "op"
                ? state.op === key && state.fresh
                  ? "bg-icon-paper text-ios-amber"
                  : "bg-ios-amber active:bg-ios-amber/70"
                : tone === "fn"
                  ? "bg-icon-metal text-hardware active:bg-icon-silver"
                  : "bg-icon-graphite active:bg-icon-steel"
            }`}
          >
            {tone === "num" ? arabicDigits(label ?? key) : (label ?? key)}
          </Tap>
        ))}
      </div>
    </div>
  );
}
