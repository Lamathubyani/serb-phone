import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import rawData from "@/data/lost-phone-data.json";
import { parseLostPhoneData } from "@/data/serbData";
import { WhatsAppApp } from "@/components/apps/WhatsAppApp";
import { HomeScreen } from "@/components/iphone/HomeScreen";
import { LockScreen } from "@/components/iphone/LockScreen";

afterEach(() => {
  cleanup();
});

function extractStoredFirstChatTexts(json: unknown): {
  chatId: string | null;
  texts: string[];
} {
  if (typeof json !== "object" || json === null) return { chatId: null, texts: [] };
  const wa = (json as Record<string, unknown>)["whatsapp"];
  if (typeof wa !== "object" || wa === null) return { chatId: null, texts: [] };

  const waRec = wa as Record<string, unknown>;
  const order = Array.isArray(waRec["order"])
    ? waRec["order"].filter((x): x is string => typeof x === "string")
    : [];
  const chats = waRec["chats"];

  let firstId: string | null = order[0] ?? null;
  let firstChat: Record<string, unknown> | null = null;

  if (Array.isArray(chats)) {
    if (firstId) {
      firstChat =
        (chats.find(
          (c) =>
            typeof c === "object" && c !== null && (c as Record<string, unknown>)["id"] === firstId,
        ) as Record<string, unknown> | undefined) ?? null;
    } else if (chats[0] && typeof chats[0] === "object") {
      firstChat = chats[0] as Record<string, unknown>;
      const idVal = firstChat["id"];
      firstId = typeof idVal === "string" ? idVal : null;
    }
  } else if (typeof chats === "object" && chats !== null) {
    const chatsRec = chats as Record<string, unknown>;
    if (!firstId) firstId = Object.keys(chatsRec)[0] ?? null;
    const candidate = firstId ? chatsRec[firstId] : undefined;
    if (typeof candidate === "object" && candidate !== null) {
      firstChat = candidate as Record<string, unknown>;
    }
  } else if (firstId) {
    const direct = waRec[firstId];
    if (typeof direct === "object" && direct !== null) {
      firstChat = direct as Record<string, unknown>;
    }
  }

  if (!firstId || !firstChat) return { chatId: null, texts: [] };

  const texts: string[] = [];
  const days = Array.isArray(firstChat["days"]) ? firstChat["days"] : [];
  for (const day of days) {
    if (typeof day !== "object" || day === null) continue;
    const messages = Array.isArray((day as Record<string, unknown>)["messages"])
      ? ((day as Record<string, unknown>)["messages"] as unknown[])
      : [];
    for (const msg of messages) {
      if (typeof msg !== "object" || msg === null) continue;
      const text = (msg as Record<string, unknown>)["text"];
      if (typeof text === "string" && text.length > 0) texts.push(text);
    }
  }
  return { chatId: firstId, texts };
}

describe("Lost phone JSON rendering fidelity", () => {
  it("loads src/data/lost-phone-data.json and renders the first chat text byte-for-byte", () => {
    const { chatId, texts: storedTexts } = extractStoredFirstChatTexts(rawData);
    render(<WhatsAppApp initialChatId={chatId ?? undefined} />);

    if (!chatId) {
      expect(screen.queryAllByTestId("whatsapp-message-text")).toHaveLength(0);
      return;
    }

    const renderedTexts = screen
      .getAllByTestId("whatsapp-message-text")
      .map((node) => node.textContent ?? "");
    expect(renderedTexts).toEqual(storedTexts);
  });

  it("renders WhatsApp chats, pinned messages, date separators, group members, LockScreen, and HomeScreen byte-for-byte without internal fields", () => {
    const fixture = {
      lock: {
        owner: "سعود",
        title: "هاتف سعود\nسطر ثاني",
        subline: { text: "سطر فرعي  بمسافتين", src: "INTERNAL_SRC_LOCK", approx: true },
        wallpaper: { text: "سرب\nSERB", composed: "INTERNAL_COMPOSED_WALL" },
        notifications: [
          {
            from: "فريق سرب",
            text: "رسالة إشعار\nمع سطر جديد",
            t: "10:15 PM",
            chat: "serb-group",
            src: "INTERNAL_SRC_NOTIF",
            approx: "INTERNAL_APPROX_NOTIF",
          },
        ],
      },
      home: {
        activeApps: ["whatsapp", "files"],
        badge: "files",
      },
      files: [
        {
          widget: {
            text: "ملف مهم\nلا تفتحه إلا بعدين",
            composed: "INTERNAL_WIDGET_COMPOSED",
          },
        },
      ],
      whatsapp: {
        status: { text: "متاح — حالة محفوظة", src: "INTERNAL_STATUS_SRC" },
        order: ["serb-group", "direct-1"],
        chats: {
          "direct-1": {
            id: "direct-1",
            name: "معاذ",
            days: [
              {
                label: "أمس",
                messages: [{ from: "معاذ", text: "هلا سعود", t: "9:00 PM" }],
              },
            ],
          },
          "serb-group": {
            id: "serb-group",
            name: "قروب سرب",
            pinned: true,
            members: [
              { name: "سعود", role: "قائد المجتمع", src: "INTERNAL_MEMBER_SRC" },
              { name: "لمى", role: "التصميم والهوية" },
            ],
            days: [
              {
                label: "",
                messages: [
                  {
                    from: "لمى",
                    text: "أول رسالة  بدون تعديل\nمع React و TypeScript",
                    t: "٨:٠١ PM",
                    pinned: true,
                    src: "INTERNAL_MSG_SRC",
                    approx: "INTERNAL_MSG_APPROX",
                    composed: "INTERNAL_MSG_COMPOSED",
                  },
                ],
              },
              {
                label: "الخميس ١٢ مارس",
                messages: [
                  {
                    from: "سعود",
                    text: "تم يا جماعة  ",
                    t: "٨:٠٥ PM",
                  },
                ],
              },
            ],
          },
        },
      },
    };

    const parsed = parseLostPhoneData(fixture);

    // 1. WhatsApp chat list order, status, pin, and opening first chat
    const { unmount } = render(<WhatsAppApp data={parsed.whatsapp} owner={parsed.lock.owner} />);
    expect(screen.queryByTestId("whatsapp-status")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "الإعدادات" }));
    expect(screen.getByTestId("whatsapp-status").textContent).toBe("متاح — حالة محفوظة");
    fireEvent.click(screen.getByRole("button", { name: "الدردشات" }));
    const rows = screen.getAllByTestId(/^whatsapp-chat-row-/);
    expect(rows.map((r) => r.getAttribute("data-testid"))).toEqual([
      "whatsapp-chat-row-serb-group",
      "whatsapp-chat-row-direct-1",
    ]);
    expect(screen.getByTestId("whatsapp-chat-pin-serb-group")).toBeInTheDocument();

    // Open first chat
    fireEvent.click(screen.getByTestId("whatsapp-chat-row-serb-group"));
    const renderedTexts = screen
      .getAllByTestId("whatsapp-message-text")
      .map((node) => node.textContent ?? "");
    expect(renderedTexts).toEqual([
      "أول رسالة  بدون تعديل\nمع React و TypeScript",
      "تم يا جماعة  ",
    ]);

    // Date separators: empty label omitted, non-empty rendered exact
    const separators = screen.getAllByTestId("whatsapp-day-separator");
    expect(separators.map((s) => s.textContent)).toEqual(["الخميس ١٢ مارس"]);

    // Incoming vs outgoing + sender name in groups + exact timestamps
    const msgNodes = screen.getAllByTestId("whatsapp-message");
    expect(msgNodes[0]?.getAttribute("data-direction")).toBe("incoming");
    expect(msgNodes[1]?.getAttribute("data-direction")).toBe("outgoing");
    expect(screen.getAllByTestId("whatsapp-message-sender").map((n) => n.textContent)).toEqual([
      "لمى",
    ]);
    expect(screen.getAllByTestId("whatsapp-message-time").map((n) => n.textContent)).toEqual([
      "٨:٠١ PM",
      "٨:٠٥ PM",
    ]);

    // Pinned bar scrolls to pinned message
    const scrollSpy = vi.fn();
    if (msgNodes[0]) msgNodes[0].scrollIntoView = scrollSpy;
    expect(screen.getByTestId("whatsapp-pinned-text").textContent).toBe(
      "أول رسالة  بدون تعديل\nمع React و TypeScript",
    );
    fireEvent.click(screen.getByTestId("whatsapp-pinned-bar"));
    expect(scrollSpy).toHaveBeenCalledTimes(1);

    // Group header opens members list with name + role
    fireEvent.click(screen.getByTestId("group-header-button"));
    expect(screen.getAllByTestId("group-member-name").map((n) => n.textContent)).toEqual([
      "أنت",
      "لمى",
    ]);
    expect(screen.getAllByTestId("group-member-role").map((n) => n.textContent)).toEqual([
      "قائد المجتمع",
      "التصميم والهوية",
    ]);

    // No internal fields rendered
    expect(document.body.textContent).not.toContain("INTERNAL_");
    unmount();

    // 2. LockScreen renders only the Lost Mode title card and notification opens chat
    const onUnlock = vi.fn();
    const lockRender = render(
      <LockScreen
        timeStr="٢٠:٥٧"
        gregorianDate="السبت، ٥ ديسمبر"
        hijriDate="٢٥ جمادى الآخرة ١٤٤٨ هـ"
        onUnlock={onUnlock}
        lockData={parsed.lock}
      />,
    );
    expect(screen.getByTestId("lock-title").textContent).toBe("هاتف سعود\nسطر ثاني");
    expect(screen.queryByTestId("lock-subline")).not.toBeInTheDocument();
    expect(screen.queryByTestId("lock-wallpaper-text")).not.toBeInTheDocument();
    expect(screen.queryByText("Beyond the prompt")).not.toBeInTheDocument();
    expect(lockRender.container.querySelectorAll("img:not([data-app-icon])")).toHaveLength(0);
    expect(document.body.textContent).not.toContain("INTERNAL_");
    fireEvent.click(screen.getByTestId("lock-notification-0"));
    expect(onUnlock).toHaveBeenCalledWith({ appId: "whatsapp", whatsappChatId: "serb-group" });
    lockRender.unmount();

    // 3. HomeScreen renders only home.activeApps, red dot badge on Files, and files[0].widget.text opens Files
    const onOpenApp = vi.fn();
    render(
      <HomeScreen
        onOpenApp={onOpenApp}
        visitedApps={[]}
        onOpenReveal={() => {}}
        homeData={parsed.home}
      />,
    );
    expect(screen.getByTestId("files-widget-text").textContent).toBe("ملف مهم\nلا تفتحه إلا بعدين");
    expect(screen.getByTestId("badge-dot-files")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Discord" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "الملاحظات" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "الصور" })).not.toBeInTheDocument();
    fireEvent.click(screen.getByTestId("files-home-widget"));
    expect(onOpenApp).toHaveBeenCalledWith({ appId: "files" });
    expect(document.body.textContent).not.toContain("INTERNAL_");
  });
});
