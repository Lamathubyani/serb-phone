import { ChevronLeft, ChevronRight, Image, Phone, User, Users, Video, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ParsedWhatsAppChat } from "@/types/iphone";

interface WhatsAppMembersViewProps {
  chat: ParsedWhatsAppChat;
  owner: string;
  onClose: () => void;
  onCall?: (() => void) | undefined;
  onOpenMedia?: (() => void) | undefined;
}
function tone(name: string) {
  let hash = 0;
  for (const char of name) hash = (hash * 17 + char.charCodeAt(0)) % 6;
  return `wa-tone-${hash}`;
}
export function WhatsAppMembersView({ chat, owner, onClose, onCall, onOpenMedia }: WhatsAppMembersViewProps) {
  const Icon = chat.isGroup ? Users : User;
  const images = chat.days.flatMap(day => day.messages).filter(message => message.image).length;
  const actions = chat.isGroup
    ? [{ label: "صوت", icon: Phone }, { label: "فيديو", icon: Video }]
    : [{ label: "رسالة", icon: MessageCircle }, { label: "صوت", icon: Phone }, { label: "فيديو", icon: Video }];
  return (
    <div dir="rtl" data-testid="whatsapp-profile" className="phone-safe-screen profile-slide flex h-full w-full flex-col bg-whatsapp-list text-foreground">
      <header className="grid h-[46px] shrink-0 grid-cols-[1fr_auto_1fr] items-center pr-2.5 pl-3.5">
        <Button variant="ios" size="unstyled" onClick={onClose} aria-label="العودة للمحادثة" className="h-8 w-8 justify-self-start text-foreground"><ChevronRight className="h-6 w-6" /></Button>
        <h2 className="text-[17px] font-semibold">{chat.isGroup ? "معلومات المجموعة" : "معلومات الاتصال"}</h2>
        <span />
      </header>
      <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto pb-10">
        <section className="flex flex-col items-center px-5 pt-3 pb-1.5 text-center">
          <div className={`wa-avatar ${tone(chat.name)} flex h-24 w-24 items-center justify-center rounded-full`}><Icon className="h-12 w-12" fill="currentColor" /></div>
          {chat.name && <h1 dir="auto" className="mt-3 whitespace-pre-line text-center text-[24px] font-bold">{chat.name}</h1>}
          {chat.isGroup && <p dir="auto" className="mt-0.5 text-[15px] text-whatsapp-text2">مجموعة · {chat.members.length} أعضاء</p>}
        </section>
        <div className="flex gap-2 p-4">
          {actions.map(({ label, icon: Action }) => (
            <Button key={label} variant="ios" size="unstyled" onClick={label === "رسالة" ? onClose : onCall} className="flex h-16 flex-1 flex-col items-center justify-center gap-1 rounded-[12px] bg-whatsapp-field text-[13px] text-whatsapp-soft-text">
              <Action className="h-5 w-5 text-whatsapp-green" />{label}
            </Button>
          ))}
        </div>
        {!chat.isGroup && (
          <div className="mx-4 mb-4 overflow-hidden rounded-[12px] bg-whatsapp-field">
            <Button variant="ios" size="unstyled" onClick={onOpenMedia} className="flex w-full items-center justify-start gap-3 rounded-none px-3.5 py-3 text-right text-[16px]">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[7px] bg-ios-blue text-foreground"><Image className="h-4 w-4" /></span>
              <span className="min-w-0 flex-1">الوسائط والروابط والمستندات</span>
              <span data-testid="whatsapp-media-count" className="text-[15px] text-whatsapp-text2">{images}</span>
              <ChevronLeft className="h-4 w-4 text-whatsapp-text2" />
            </Button>
          </div>
        )}
        {chat.isGroup && <>
          <div className="flex items-center justify-between px-[30px] pt-1.5 pb-[7px] text-[14px] text-whatsapp-text2"><span>{chat.members.length} أعضاء</span></div>
          <div className="mx-4 overflow-hidden rounded-[12px] bg-whatsapp-field">
            {chat.members.map((member, index) => <div key={index} data-testid="group-member-item" className="flex items-center gap-3 border-b-[0.5px] border-whatsapp-chip-border px-3.5 py-[9px] last:border-b-0">
              <div className={`wa-avatar ${tone(member.name)} flex h-10 w-10 shrink-0 items-center justify-center rounded-full`}><User className="h-5 w-5" fill="currentColor" /></div>
              <div className="min-w-0 flex-1">
                {member.name && <p dir="auto" data-testid="group-member-name" className="whitespace-pre-wrap break-words text-[16px]">{member.name === owner ? "أنت" : member.name}</p>}
                {member.role && <p dir="auto" data-testid="group-member-role" className="whitespace-pre-wrap text-[13px] text-whatsapp-text2">{member.role}</p>}
              </div>
            </div>)}
          </div>
        </>}
      </div>
    </div>
  );
}
