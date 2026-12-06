import { ChevronRight, Image, Phone, User, Users, Video, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ParsedWhatsAppChat } from "@/types/iphone";

interface WhatsAppMembersViewProps {
  chat: ParsedWhatsAppChat;
  owner: string;
  onClose: () => void;
}
export function WhatsAppMembersView({ chat, owner, onClose }: WhatsAppMembersViewProps) {
  const Icon = chat.isGroup ? Users : User;
  const images = chat.days.flatMap(day => day.messages).filter(message => message.image).length;
  return (
    <div dir="rtl" data-testid="whatsapp-profile" className="phone-safe-screen profile-slide flex h-full w-full flex-col bg-whatsapp-list text-foreground">
      <header className="flex shrink-0 items-center gap-2 border-b border-border bg-whatsapp-chrome px-3 py-2.5">
        <Button variant="ios" size="unstyled" onClick={onClose} aria-label="العودة للمحادثة" className="h-8 w-8 text-ios-blue"><ChevronRight className="h-5 w-5" /></Button>
        <h2 className="text-[16px] font-semibold">{chat.isGroup ? "معلومات المجموعة" : "معلومات الاتصال"}</h2>
      </header>
      <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto">
        <section className="flex flex-col items-center gap-3 px-4 py-6">
          <div className="wa-avatar flex h-24 w-24 items-center justify-center rounded-full text-icon-paper"><Icon className="h-12 w-12" /></div>
          {chat.name && <h1 dir="auto" className="whitespace-pre-line text-center text-[24px] font-semibold">{chat.name}</h1>}
          {chat.isGroup ? <p dir="auto" className="text-[14px] text-muted-foreground">مجموعة · {chat.members.length} أعضاء</p> : (
            <div className="mt-2 flex justify-center gap-8">
              {[{ label: "رسالة", icon: MessageCircle }, { label: "صوت", icon: Phone }, { label: "فيديو", icon: Video }].map(({ label, icon: Action }) => (
                <Button key={label} variant="ios" size="unstyled" className="flex w-16 flex-col gap-2 text-[13px] text-ios-blue"><span className="flex h-12 w-12 items-center justify-center rounded-full bg-whatsapp-chrome"><Action className="h-5 w-5" /></span>{label}</Button>
              ))}
            </div>
          )}
        </section>
        {!chat.isGroup && <div className="mx-4 flex items-center gap-3 border-y border-border py-4 text-[14px]"><Image className="h-5 w-5 text-ios-blue" /><span className="min-w-0 flex-1">الوسائط والروابط والمستندات</span><span data-testid="whatsapp-media-count" className="text-muted-foreground">{images}</span><ChevronRight className="h-4 w-4 rotate-180 text-muted-foreground" /></div>}
        {chat.isGroup && <div className="divide-y divide-border px-4">
          {chat.members.map((member, index) => <div key={index} data-testid="group-member-item" className="flex items-center gap-3 py-3">
            <div className="wa-avatar flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-icon-paper"><User className="h-5 w-5" /></div>
            <div className="min-w-0 flex-1">
              {member.name && <p dir="auto" data-testid="group-member-name" className="whitespace-pre-wrap break-words text-[14px] font-semibold">{member.name === owner ? "أنت" : member.name}</p>}
              {member.role && <p dir="auto" data-testid="group-member-role" className="mt-0.5 whitespace-pre-wrap text-[12px] text-muted-foreground">{member.role}</p>}
            </div>
          </div>)}
        </div>}
      </div>
    </div>
  );
}
