import { LOCK_OWNER, WHATSAPP_DATA } from "@/data/serbData";
import type { ParsedWhatsAppChat } from "@/types/iphone";

export function unreadCount(chat: ParsedWhatsAppChat, owner = LOCK_OWNER): number {
  const messages = chat.days.flatMap((day) => day.messages);
  let lastOwnerIndex = -1;
  messages.forEach((message, index) => {
    if (message.from === owner) lastOwnerIndex = index;
  });
  return messages.length - lastOwnerIndex - 1;
}

export function chatsWithUnread(chats = WHATSAPP_DATA.chats, owner = LOCK_OWNER): number {
  return chats.filter((chat) => unreadCount(chat, owner) > 0).length;
}
