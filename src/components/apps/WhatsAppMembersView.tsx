import { ChevronRight, User, Users } from "lucide-react";
import type { ParsedWhatsAppChat } from "@/types/iphone";

interface WhatsAppMembersViewProps {
  chat: ParsedWhatsAppChat;
  onClose: () => void;
}

export function WhatsAppMembersView({ chat, onClose }: WhatsAppMembersViewProps) {
  return (
    <div dir="rtl" className="phone-safe-screen flex h-full w-full flex-col bg-whatsapp-list text-foreground">
      <div className="flex items-center gap-2 border-b border-border bg-whatsapp-chrome px-3 py-2.5">
        <button
          type="button"
          onClick={onClose}
          aria-label="العودة للمحادثة"
          className="flex h-8 w-8 items-center justify-center rounded-full text-ios-blue hover:bg-foreground/10"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-secondary text-foreground/85">
          <Users className="h-4.5 w-4.5" />
        </div>
        {chat.name.length > 0 && (
          <h2 dir="auto" className="min-w-0 flex-1 truncate whitespace-pre-wrap text-[15px] font-bold">
            {chat.name}
          </h2>
        )}
      </div>

      <div className="no-scrollbar flex-1 divide-y divide-border overflow-y-auto px-3 py-2">
        {chat.members.map((member, index) => (
          <div
            key={`${member.name}-${index}`}
            data-testid="group-member-item"
            className="flex items-center gap-3 py-3"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-secondary text-foreground/75">
              <User className="h-4.5 w-4.5" />
            </div>
            <div className="min-w-0 flex-1">
              {member.name.length > 0 && (
                <p
                  dir="auto"
                  data-testid="group-member-name"
                  className="whitespace-pre-wrap break-words text-[14px] font-semibold text-foreground"
                >
                  {member.name}
                </p>
              )}
              {member.role.length > 0 && (
                <p
                  dir="auto"
                  data-testid="group-member-role"
                  className="mt-0.5 whitespace-pre-wrap break-words text-[12px] leading-snug text-muted-foreground"
                >
                  {member.role}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}