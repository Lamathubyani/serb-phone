import { useState } from "react";
import { ChevronRight, FileText, Folder, Image as ImageIcon } from "lucide-react";
import sarabLogoLight from "@/assets/sarab-logo-light.png.asset.json";

interface VirtualFile {
  id: string;
  name: string;
  folder: string;
  size: string;
  kind: "doc" | "logo";
  summary: string;
}

const FILES: VirtualFile[] = [
  {
    id: "f1",
    name: "هوية_سرب_الأصلية.pdf",
    folder: "التصاميم والهوية",
    size: "203 KB",
    kind: "logo",
    summary: "الشعار الرسمي لمجتمع سرب بأبعاده الأصلية وهويته البكسلية المعتمدة.",
  },
  {
    id: "f2",
    name: "خطة_فعاليات_دفعة_8.pdf",
    folder: "سرب — دفعة 8",
    size: "1.4 MB",
    kind: "doc",
    summary:
      "الجدول المعتمد للقاء دفعة 8: 20 دقيقة كسر جليد وتحدي برومبت (لمياء) · 40 دقيقة ورشة «ابنِ فكرتك في 30 دقيقة» وديمو AI Sandbox (لمى ومعاذ) · 25 دقيقة جدار الأفكار والضيافة (فصيل وفدوى بإشراف سعود).",
  },
  {
    id: "f3",
    name: "قائمة_أدوات_AI_Lab.md",
    folder: "سرب — دفعة 8",
    size: "48 KB",
    kind: "doc",
    summary:
      "قائمة تجارب معاذ وفصيل: وكلاء ذكاء اصطناعي، RAG باللغة العربية، وبناء نماذج سريعة بدون تعقيد.",
  },
  {
    id: "f4",
    name: "ملخص_اجتماع_طويق.txt",
    folder: "ملخصات الاجتماعات",
    size: "19 KB",
    kind: "doc",
    summary:
      "اتفق الفريق على استمرار اللقاءات العملية الأسبوعية وتوثيق كل لحظة في ألبوم ذكريات سرب 🐝.",
  },
];

export function FilesApp() {
  const [openFile, setOpenFile] = useState<VirtualFile | null>(null);

  if (openFile) {
    return (
      <div className="flex h-full w-full flex-col bg-[#111216] pt-12 pb-6 text-white">
        <div className="flex items-center justify-between border-b border-white/10 px-3 py-2.5">
          <button
            type="button"
            onClick={() => setOpenFile(null)}
            className="inline-flex items-center gap-0.5 text-[13px] font-medium text-ios-blue"
          >
            <ChevronRight className="h-5 w-5" />
            <span>الملفات</span>
          </button>
          <span className="font-display text-[11px] text-white/50">{openFile.size}</span>
        </div>

        <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
          {openFile.kind === "logo" ? (
            <div className="rounded-3xl border border-white/12 bg-white/5 p-6">
              <img
                src={sarabLogoLight.url}
                alt="شعار سرب الأصلي"
                className="mx-auto w-48 object-contain"
              />
            </div>
          ) : (
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-ios-blue/15 text-ios-blue">
              <FileText className="h-8 w-8" />
            </div>
          )}
          <h2 className="mt-4 text-[16px] font-bold">{openFile.name}</h2>
          <p className="mt-1 text-[11.5px] text-white/50">{openFile.folder}</p>
          <p className="mt-4 rounded-2xl border border-white/10 bg-white/5 p-4 text-[13px] leading-relaxed text-white/85">
            {openFile.summary}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full w-full flex-col bg-[#0F1014] pt-12 pb-6 text-white">
      <div className="px-4 pt-1 pb-3">
        <p className="text-[11.5px] font-semibold text-ios-blue">iCloud Drive</p>
        <h1 className="text-[24px] font-bold">الملفات</h1>
      </div>

      <div className="no-scrollbar flex-1 space-y-2.5 overflow-y-auto px-4">
        <div className="grid grid-cols-2 gap-2.5">
          {["سرب — دفعة 8", "التصاميم والهوية"].map((dir) => (
            <div
              key={dir}
              className="flex items-center gap-2.5 rounded-2xl border border-white/8 bg-white/5 p-3"
            >
              <Folder className="h-6 w-6 shrink-0 fill-ios-blue text-ios-blue" />
              <span className="truncate text-[12px] font-semibold">{dir}</span>
            </div>
          ))}
        </div>

        <p className="pt-2 text-[11.5px] font-semibold text-white/50">الملفات الأخيرة</p>
        {FILES.map((file) => (
          <button
            key={file.id}
            type="button"
            onClick={() => setOpenFile(file)}
            className="flex w-full items-center gap-3 rounded-2xl border border-white/8 bg-white/5 p-3 text-right transition hover:bg-white/10"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-ios-blue/15 text-ios-blue">
              {file.kind === "logo" ? (
                <ImageIcon className="h-5 w-5" />
              ) : (
                <FileText className="h-5 w-5" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-semibold">{file.name}</p>
              <p className="text-[11px] text-white/50">
                {file.folder} · {file.size}
              </p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}