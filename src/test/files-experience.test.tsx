import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import rawData from "@/data/lost-phone-data.json";
import { FilesApp } from "@/components/apps/FilesApp";
import { WhatsAppApp } from "@/components/apps/WhatsAppApp";
import { WHATSAPP_DATA } from "@/data/serbData";
import {
  LOCKED_FILE,
  getFileNotification,
  getOpenedApps,
  isFileOpened,
  markFileOpened,
  parseLockedFile,
  pickFileNotification,
  resetFileExperience,
  trackOpenedApp,
} from "@/lib/fileExperience";

beforeEach(() => {
  vi.useFakeTimers();
  resetFileExperience();
});
afterEach(() => {
  cleanup();
  resetFileExperience();
  vi.useRealTimers();
  vi.restoreAllMocks();
});
function file() {
  if (!LOCKED_FILE) throw new Error("Populated file data required");
  return LOCKED_FILE;
}
function code(value: string) {
  for (const digit of value) fireEvent.click(screen.getByRole("button", { name: digit }));
}
function open() {
  fireEvent.click(screen.getByTestId("locked-file-item"));
}
function advance(ms: number) {
  act(() => vi.advanceTimersByTime(ms));
}

describe("Locked Files flow", () => {
  it("renders every stored reveal line exactly, in order, without metadata", () => {
    const parsed = file();
    render(<FilesApp />);
    open();
    code(parsed.passcode);
    advance(1100);
    const raw = rawData.files[0];
    if (!raw) throw new Error("Missing raw file");
    expect(screen.getAllByTestId("file-reveal-text").map((n) => n.textContent)).toEqual(
      raw.reveal.lines.map((line) => line.text),
    );
    expect(screen.getByTestId("file-reveal").textContent).not.toContain("draft:");
  });
  it("opens on correct 0041 code, shows exact feedback first, and persists direct reveal after remount", () => {
    expect(file().passcode).toBe("0041");
    const view = render(<FilesApp />);
    open();
    code("0041");
    expect(screen.getByTestId("file-feedback").textContent).toBe(file().correct);
    expect(screen.queryByTestId("file-reveal")).not.toBeInTheDocument();
    advance(1100);
    expect(isFileOpened()).toBe(true);
    expect(localStorage.getItem("serb.fileOpened")).toBe("1");
    view.unmount();
    render(<FilesApp />);
    open();
    expect(screen.getByTestId("file-reveal")).toBeInTheDocument();
    expect(screen.queryByTestId("passcode-dots")).not.toBeInTheDocument();
  });
  it("Quick Look bar: تم returns to the list and the file reopens without the passcode", () => {
    render(<FilesApp />);
    open();
    code("0041");
    advance(1100);
    const before = screen.getAllByTestId("file-reveal-text").map((n) => n.textContent);
    const bar = screen.getByTestId("file-quicklook-bar");
    expect(bar.textContent).toContain(file().name);
    fireEvent.click(screen.getByTestId("file-quicklook-done"));
    expect(screen.queryByTestId("file-reveal")).not.toBeInTheDocument();
    open();
    expect(screen.getByTestId("file-reveal")).toBeInTheDocument();
    expect(screen.queryByTestId("passcode-dots")).not.toBeInTheDocument();
    expect(screen.getAllByTestId("file-reveal-text").map((n) => n.textContent)).toEqual(before);
  });
  it("clears first wrong code and opens on second wrong attempt across app mounts", () => {
    const view = render(<FilesApp />);
    open();
    code("9999");
    expect(screen.getByTestId("file-feedback").textContent).toBe(file().wrongAttempt1);
    expect(isFileOpened()).toBe(false);
    advance(400);
    expect(screen.getByTestId("passcode-dots")).toHaveAttribute("data-count", "0");
    view.unmount();
    render(<FilesApp />);
    open();
    code("8888");
    expect(screen.getByTestId("file-feedback").textContent).toBe(file().openOnAttempt2);
    advance(1100);
    expect(screen.getByTestId("file-reveal")).toBeInTheDocument();
  });
  it("opens the stored hint chat and the reveal Discord destination", () => {
    const hint = vi.fn();
    const discord = vi.fn();
    render(<FilesApp onOpenHint={hint} onOpenDiscord={discord} />);
    open();
    fireEvent.click(screen.getByRole("button", { name: file().hint.text }));
    expect(hint).toHaveBeenCalledWith("muath");
    code("0041");
    advance(1100);
    const line = file().lines.find((line) => line.link);
    if (!line) throw new Error("Discord link required");
    fireEvent.click(screen.getByRole("button", { name: line.text }));
    expect(discord).toHaveBeenCalledWith({ server: "serb", channel: "announce" });
  });
  it("scrolls the hint chat to its pinned message", () => {
    const scroll = vi.fn();
    Object.defineProperty(HTMLElement.prototype, "scrollIntoView", {
      configurable: true,
      value: scroll,
    });
    render(<WhatsAppApp initialChatId="muath" initialPinned />);
    advance(0);
    const pinned = WHATSAPP_DATA.chats
      .find((chat) => chat.id === "muath")
      ?.days.flatMap((day) => day.messages)
      .find((msg) => msg.pinned);
    if (!pinned) throw new Error("Pinned hint message required");
    expect(scroll).toHaveBeenCalledWith({ block: "center" });
    expect(
      document.querySelector(`[data-message-id="${pinned.id}"]`)?.querySelector(".ring-2"),
    ).not.toBeNull();
  });
  it("picks the first unopened app in whatsapp, discord, notes, photos priority order", () => {
    expect(file().afterOpen.priority).toEqual(["whatsapp", "discord", "notes", "photos"]);
    expect(pickFileNotification(file(), [])?.app).toBe("whatsapp");
    expect(pickFileNotification(file(), ["whatsapp"])?.app).toBe("discord");
    expect(pickFileNotification(file(), ["whatsapp", "discord"])?.app).toBe("notes");
    expect(pickFileNotification(file(), ["whatsapp", "discord", "notes"])?.app).toBe("photos");
    expect(pickFileNotification(file(), ["whatsapp", "discord", "notes", "photos"])).toBeNull();
    expect(
      pickFileNotification(
        { ...file(), afterOpen: { ...file().afterOpen, onlyIfNotOpened: false } },
        ["whatsapp"],
      )?.app,
    ).toBe("whatsapp");
  });
  it("tracks session apps, selects at two seconds, auto hides at five seconds, and never repeats", () => {
    expect(file().afterOpen.delaySeconds).toBe(2);
    markFileOpened(file());
    trackOpenedApp("files");
    trackOpenedApp("whatsapp");
    trackOpenedApp("whatsapp");
    expect(getOpenedApps()).toEqual(["files", "whatsapp"]);
    expect(JSON.parse(sessionStorage.getItem("serb.openedApps") ?? "[]")).toEqual([
      "files",
      "whatsapp",
    ]);
    advance(1999);
    expect(getFileNotification()).toBeNull();
    advance(1);
    expect(getFileNotification()?.app).toBe("discord");
    advance(4999);
    expect(getFileNotification()?.app).toBe("discord");
    advance(1);
    expect(getFileNotification()).toBeNull();
    markFileOpened(file());
    advance(2000);
    expect(getFileNotification()).toBeNull();
    resetFileExperience();
    expect(isFileOpened()).toBe(false);
    expect(getOpenedApps()).toEqual([]);
  });
  it("does not create a file or missing display strings from empty data", () => {
    expect(parseLockedFile({})).toBeNull();
    const missing = parseLockedFile({ files: [{}] });
    expect(missing?.name).toBe("");
    expect(missing?.lines).toEqual([]);
    render(<FilesApp file={null} />);
    expect(screen.queryByTestId("locked-file-item")).not.toBeInTheDocument();
  });
  it("keeps working when localStorage and sessionStorage throw", () => {
    const block = () => {
      throw new DOMException("Blocked", "SecurityError");
    };
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(block);
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(block);
    vi.spyOn(Storage.prototype, "removeItem").mockImplementation(block);

    expect(isFileOpened()).toBe(false);
    trackOpenedApp("whatsapp");
    expect(getOpenedApps()).toEqual(["whatsapp"]);

    const view = render(<FilesApp />);
    open();
    code("0041");
    advance(1100);
    expect(screen.getByTestId("file-reveal")).toBeInTheDocument();
    expect(isFileOpened()).toBe(false);
    view.unmount();
  });
});
