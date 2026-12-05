import { useState } from "react";
import { CheckCircle2, Circle, Plus } from "lucide-react";
import { INITIAL_REMINDERS } from "@/data/sarabData";
import type { ReminderItem } from "@/types/iphone";

export function RemindersApp() {
  const [items, setItems] = useState<ReminderItem[]>(() =>
    INITIAL_REMINDERS.map((r) => ({ ...r }))
  );
  const [newTitle, setNewTitle] = useState("");

  const remainingCount = items.filter((r) => !r.done).length;

  const toggleItem = (id: string) => {
    setItems((prev) => prev.map((r) => (r.id === id ? { ...r, done: !r.done } : r)));
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const text = newTitle.trim();
    if (!text) return;
    setItems((prev) => [
      { id: `rem-${Date.now()}`, title: text, due: "اليوم", list: "سرب", done: false },
      ...prev,
    ]);
    setNewTitle("");
  };

  return (
    <div className="flex h-full w-full flex-col bg-[#0F1012] pt-12 pb-6 text-white">
      <div className="px-4 pt-1 pb-3">
        <h1 className="text-[24px] font-bold">التذكيرات</h1>
        <div className="mt-3 grid grid-cols-2 gap-2.5">
          <div className="rounded-2xl bg-[#1C1C1E] p-3">
            <div className="flex items-center justify-between">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-ios-blue text-[12px] font-bold">
                5
              </span>
              <span className="font-display text-[22px] font-bold tabular-nums">
                {remainingCount}
              </span>
            </div>
            <p className="mt-2 text-[12px] font-semibold text-white/70">اليوم</p>
          </div>
          <div className="rounded-2xl bg-[#1C1C1E] p-3">
            <div className="flex items-center justify-between">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-ios-amber text-[12px]">
                🐝
              </span>
              <span className="font-display text-[22px] font-bold tabular-nums">
                {items.length}
              </span>
            </div>
            <p className="mt-2 text-[12px] font-semibold text-white/70">قائمة سرب</p>
          </div>
        </div>
      </div>

      <div className="no-scrollbar flex-1 space-y-2 overflow-y-auto px-4">
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => toggleItem(item.id)}
            className="flex w-full items-start gap-3 rounded-2xl bg-[#1C1C1E] px-3.5 py-3 text-right transition hover:bg-[#252528]"
          >
            {item.done ? (
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-ios-blue" />
            ) : (
              <Circle className="mt-0.5 h-5 w-5 shrink-0 text-white/35" />
            )}
            <div className="min-w-0 flex-1">
              <p
                className={`text-[13.5px] font-medium leading-snug ${
                  item.done ? "text-white/40 line-through" : "text-white"
                }`}
              >
                {item.title}
              </p>
              <div className="mt-1 flex items-center gap-2 text-[11px] text-white/50">
                <span>{item.due}</span>
                {item.priority === "high" && !item.done && (
                  <span className="rounded bg-ios-red/20 px-1.5 py-0.5 text-[10px] font-semibold text-ios-red">
                    مهم
                  </span>
                )}
              </div>
            </div>
          </button>
        ))}
      </div>

      <form onSubmit={handleAdd} className="mx-4 mt-2 flex items-center gap-2 rounded-2xl bg-[#1C1C1E] px-3 py-2">
        <Plus className="h-4.5 w-4.5 shrink-0 text-ios-blue" />
        <input
          type="text"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          placeholder="إضافة تذكير جديد..."
          className="min-w-0 flex-1 bg-transparent text-[12.5px] text-white placeholder:text-white/40 focus:outline-none"
        />
      </form>
    </div>
  );
}