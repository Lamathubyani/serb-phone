import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { WhatsAppApp } from "@/components/apps/WhatsAppApp";
import { LOCKED_FILE } from "@/lib/fileExperience";
import { formatMessageTime24 } from "@/lib/messageTime";

afterEach(cleanup);

describe("Passcode hint time", () => {
  it("formats 24-hour times with Arabic numerals", () => {
    expect(formatMessageTime24("00:41")).toBe("٠٠:٤١");
    expect(formatMessageTime24("أمس 13:05")).toBe("أمس ١٣:٠٥");
  });

  it("shows the hint message at ٠٠:٤١ while the rest of the chat stays 12-hour", () => {
    expect(LOCKED_FILE?.passcode).toBe("0041");
    render(<WhatsAppApp initialChatId={LOCKED_FILE?.hint.chat ?? "muath"} />);
    const times = screen.getAllByTestId("whatsapp-message-time").map((t) => t.textContent);
    expect(times.filter((t) => t === "٠٠:٤١")).toHaveLength(1);
    expect(times.some((t) => /[صم]$/.test(t ?? ""))).toBe(true);
  });
});
