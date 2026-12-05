import { useState } from "react";
import { ChevronRight, MailOpen } from "lucide-react";

interface MailItem {
  id: string;
  from: string;
  subject: string;
  time: string;
  unread?: boolean;
  body: string;
}

const EMAILS: MailItem[] = [
  {
    id: "em-1",
    from: "أكاديمية طويق — تنسيق القاعات",
    subject: "تأكيد حجز قاعة لقاء دفعة 8 — مجتمع سرب",
    time: "6:15 م",
    unread: true,
    body: "الأستاذ سعود، نؤكد لكم حجز قاعة الابتكار مع الشاشة والصوتيات للقاء فريق ومجتمع سرب الترحيبي بالدفعة الثامنة. نتمنى لكم أمسية مثمرة!",
  },
  {
    id: "em-2",
    from: "لمى ولمياء — فعاليات سرب",
    subject: "مسودة بطاقات تحدي «ابنِ فكرتك في 30 دقيقة»",
    time: "4:50 م",
    unread: true,
    body: "أهلاً سعود، أرفقنا الصيغة النهائية لبطاقات كسر الجليد وتحدي البرومبت عشان نراجعها الليلة في الاجتماع مع فصيل وفدوى.",
  },
  {
    id: "em-3",
    from: "معاذ — مختبر الذكاء الاصطناعي",
    subject: "ملخص تجهيز AI Sandbox للقاء القادم",
    time: "أمس",
    body: "سعود، جهزت البيئة التجريبية للوكلاء الذكيين وتعمل بسلاسة عالية. جاهزين نعرضها قدام دفعة 8 ونخليهم يجربون بأنفسهم!",
  },
  {
    id: "em-4",
    from: "فدوى — التنظيم والعمليات",
    subject: "قائمة الضيافة والجدول الزمني",
    time: "أمس",
    body: "تم تأكيد القهوة السعودية والضيافة وترتيب الجدول الزمني على 3 فقرات متوازنة.",
  },
];

export function MailApp() {
  const [selected, setSelected] = useState<MailItem | null>(null);

  if (selected) {
    return (
      <div className="flex h-full w-full flex-col bg-[#0F1014] pt-12 pb-6 text-white">
        <div className="flex items-center justify-between border-b border-white/10 px-3 py-2.5">
          <button
            type="button"
            onClick={() => setSelected(null)}
            className="inline-flex items-center gap-0.5 text-[13px] font-medium text-ios-blue"
          >
            <ChevronRight className="h-5 w-5" />
            <span>البريد الوارد</span>
          </button>
          <span className="text-[11px] text-white/45">{selected.time}</span>
        </div>

        <div className="no-scrollbar flex-1 space-y-4 overflow-y-auto px-5 py-4">
          <div>
            <h2 className="text-[18px] font-bold leading-snug">{selected.subject}</h2>
            <p className="mt-1.5 text-[12.5px] font-medium text-ios-blue">{selected.from}</p>
            <p className="text-[11px] text-white/45">إلى: سعود &lt;saud@sarab.ai&gt;</p>
          </div>
          <div className="h-px bg-white/10" />
          <p className="text-[13.5px] leading-[1.85] text-white/85">{selected.body}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full w-full flex-col bg-[#0F1014] pt-12 pb-6 text-white">
      <div className="flex items-center justify-between px-4 pt-1 pb-3">
        <div>
          <h1 className="text-[24px] font-bold">البريد الوارد</h1>
          <p className="font-display text-[11px] text-white/45">saud@sarab.ai</p>
        </div>
        <MailOpen className="h-5 w-5 text-ios-blue" />
      </div>

      <div className="no-scrollbar flex-1 divide-y divide-white/8 overflow-y-auto px-3">
        {EMAILS.map((mail) => (
          <button
            key={mail.id}
            type="button"
            onClick={() => setSelected(mail)}
            className="flex w-full items-start gap-2.5 py-3.5 text-right transition hover:bg-white/5 px-2 rounded-xl"
          >
            <span
              className={`mt-2 h-2 w-2 shrink-0 rounded-full ${
                mail.unread ? "bg-ios-blue" : "bg-transparent"
              }`}
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <p className="truncate text-[13.5px] font-bold text-white">{mail.from}</p>
                <span className="shrink-0 text-[11px] text-white/45">{mail.time}</span>
              </div>
              <p className="mt-0.5 truncate text-[12.5px] font-medium text-white/90">
                {mail.subject}
              </p>
              <p className="mt-0.5 line-clamp-2 text-[11.5px] text-white/55">{mail.body}</p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}