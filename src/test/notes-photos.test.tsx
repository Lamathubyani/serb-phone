import { createRef } from "react";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import rawData from "@/data/lost-phone-data.json";
import { PHOTO_ASSET_MAP, parseLostPhoneData } from "@/data/serbData";
import { NotesApp, type NotesAppHandle } from "@/components/apps/NotesApp";
import { PhotosApp, type PhotosAppHandle } from "@/components/apps/PhotosApp";

afterEach(() => {
  cleanup();
});

const STRATUM_TITLE = "Stratum 🦅";

function findRawNoteBody(json: unknown, title: string): string | null {
  if (typeof json !== "object" || json === null) return null;
  const notes = (json as Record<string, unknown>)["notes"];
  if (!Array.isArray(notes)) return null;
  for (const item of notes) {
    if (typeof item !== "object" || item === null) continue;
    const rec = item as Record<string, unknown>;
    if (rec["title"] === title && typeof rec["body"] === "string") {
      return rec["body"];
    }
  }
  return null;
}

describe("Notes and Photos JSON rendering fidelity", () => {
  it('loads src/data/lost-phone-data.json and renders the "Stratum 🦅" note body byte-for-byte', () => {
    const storedBody = findRawNoteBody(rawData, STRATUM_TITLE);
    render(<NotesApp initialNoteTitle={storedBody !== null ? STRATUM_TITLE : undefined} />);

    if (storedBody === null) {
      expect(screen.queryByTestId("note-detail-body")).not.toBeInTheDocument();
      return;
    }

    expect(screen.getByTestId("note-detail-title").textContent).toBe(STRATUM_TITLE);
    expect(screen.getByTestId("note-detail-body").textContent).toBe(storedBody);
  });

  it('renders pinned Notes first with body-derived titles, exact "Stratum 🦅" body, openNoteByTitle, and hides src', () => {
    const expectedBody = "فكرة Stratum  بدون تعديل\nالسطر الثاني\n\nالسطر الأخير  ";
    const fixture = {
      notes: [
        { title: "ملاحظة أولى", body: "نص أول", src: "INTERNAL_NOTE_SRC_1" },
        { title: STRATUM_TITLE, body: expectedBody, src: "INTERNAL_NOTE_SRC_STRATUM" },
      ],
    };

    const parsed = parseLostPhoneData(fixture);
    const notesRef = createRef<NotesAppHandle>();
    render(<NotesApp ref={notesRef} notes={parsed.notes} />);

    // Pinned note first; row titles use the first body line; no editing or metadata.
    expect(screen.getAllByTestId("note-list-title").map((n) => n.textContent)).toEqual([
      "فكرة Stratum  بدون تعديل",
      "نص أول",
    ]);
    expect(screen.getByRole("button", { name: "المجلدات" })).toBeInTheDocument();
    expect(screen.queryByText("تعديل")).not.toBeInTheDocument();
    expect(document.body.textContent).not.toContain("INTERNAL_NOTE_SRC");

    // Open by title via exposed imperative handle
    let opened: boolean | undefined;
    act(() => {
      opened = notesRef.current?.openNoteByTitle(STRATUM_TITLE);
    });
    expect(opened).toBe(true);
    expect(screen.getByTestId("note-detail-title").textContent).toBe("فكرة Stratum  بدون تعديل");
    expect(screen.getByTestId("note-detail-body").textContent).toBe(expectedBody);
    expect(document.body.textContent).not.toContain("INTERNAL_NOTE_SRC");

    // Return to list and open by tap
    fireEvent.click(screen.getByRole("button", { name: "الملاحظات" }));
    fireEvent.click(screen.getByTestId("note-list-item-1"));
    expect(screen.getByTestId("note-detail-body").textContent).toBe(expectedBody);
  });

  it("maps PHOTO_2 (two consecutive Faisal tiles, prize first) and PHOTO_3 (Saud), maps PHOTO_1 (two meeting tiles), PHOTO_4 and PHOTO_5, hides caption_for_designers, supports swipe and openPhoto(index)", () => {
    const fixture = {
      photos: [
        {
          file: "PHOTO_1",
          caption_for_designers: "INTERNAL_CAPTION_1",
          date: "2026-01-01",
          location: "Riyadh",
        },
        { file: "PHOTO_2", caption_for_designers: "INTERNAL_CAPTION_2" },
        { file: "PHOTO_3", caption_for_designers: "INTERNAL_CAPTION_3" },
        { file: "PHOTO_4", caption_for_designers: "INTERNAL_CAPTION_4" },
        { file: "PHOTO_5", caption_for_designers: "INTERNAL_CAPTION_5" },
      ],
    };

    const parsed = parseLostPhoneData(fixture);
    const photosRef = createRef<PhotosAppHandle>();
    render(<PhotosApp ref={photosRef} photos={parsed.photos} />);

    // PHOTO_1 and PHOTO_4 skipped; PHOTO_2 expands to 2 consecutive tiles (prize first), followed by PHOTO_3
    const tiles = screen.getAllByTestId(/^photo-tile-/);
    expect(tiles).toHaveLength(7);
    expect(tiles.map((t) => t.getAttribute("data-photo-file"))).toEqual([
      "PHOTO_1",
      "PHOTO_1",
      "PHOTO_2",
      "PHOTO_2",
      "PHOTO_3",
      "PHOTO_4",
      "PHOTO_5",
    ]);
    expect(tiles.map((t) => t.querySelector("img")?.getAttribute("src"))).toEqual([
      PHOTO_ASSET_MAP["PHOTO_1"]?.[0],
      PHOTO_ASSET_MAP["PHOTO_1"]?.[1],
      PHOTO_ASSET_MAP["PHOTO_2"]?.[0],
      PHOTO_ASSET_MAP["PHOTO_2"]?.[1],
      PHOTO_ASSET_MAP["PHOTO_3"]?.[0],
      PHOTO_ASSET_MAP["PHOTO_4"]?.[0],
      PHOTO_ASSET_MAP["PHOTO_5"]?.[0],
    ]);
    expect(document.body.textContent).not.toContain("INTERNAL_CAPTION");
    expect(document.body.textContent).not.toContain("Riyadh");
    expect(document.body.textContent).not.toContain("2026-01-01");

    // Expose openPhoto(0) -> opens full-screen viewer at first PHOTO_2 tile (Tuwaiqthon prize)
    act(() => {
      photosRef.current?.openPhoto(2);
    });
    expect(screen.getByTestId("photo-viewer")).toBeInTheDocument();
    expect(screen.getByTestId("photo-viewer-img").getAttribute("src")).toBe(
      PHOTO_ASSET_MAP["PHOTO_2"]?.[0],
    );
    expect(document.body.textContent).not.toContain("INTERNAL_CAPTION");

    // Swipe left (dx < -45) advances to second PHOTO_2 tile (Patent post), then PHOTO_3 (Latency talk)
    const stage = screen.getByTestId("photo-viewer-stage");
    fireEvent.touchStart(stage, { touches: [{ clientX: 250 }] });
    fireEvent.touchEnd(stage, { changedTouches: [{ clientX: 150 }] });
    expect(screen.getByTestId("photo-viewer-img").getAttribute("src")).toBe(
      PHOTO_ASSET_MAP["PHOTO_2"]?.[1],
    );
    fireEvent.touchStart(stage, { touches: [{ clientX: 250 }] });
    fireEvent.touchEnd(stage, { changedTouches: [{ clientX: 150 }] });
    expect(screen.getByTestId("photo-viewer-img").getAttribute("src")).toBe(
      PHOTO_ASSET_MAP["PHOTO_3"]?.[0],
    );
  });
});
