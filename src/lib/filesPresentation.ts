import rawData from "@/data/lost-phone-data.json";
export interface FileDocument {
  name: string;
  kind: "doc" | "image";
  size: string;
  modified: string;
  sharedBy: string;
  body: string;
  /** PHOTO_n key for image documents (resolved through PHOTO_ASSET_MAP). */
  photo: string;
}
export interface FileDisplayItem {
  name: string;
  modified: string;
  folder: boolean;
  empty: boolean;
  items: FileDocument[];
}
function parseDocuments(value: unknown): FileDocument[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((entry) => {
    const d = record(entry);
    const name = text(d["name"]);
    if (!name) return [];
    return [
      {
        name,
        kind: d["kind"] === "image" ? ("image" as const) : ("doc" as const),
        size: text(d["size"]),
        modified: text(d["modified"]),
        sharedBy: text(d["sharedBy"]),
        body: text(d["body"]),
        photo: text(d["photo"]),
      },
    ];
  });
}
function record(value: unknown): Record<string, unknown> {
  return typeof value === "object" && value !== null ? (value as Record<string, unknown>) : {};
}
function text(value: unknown) {
  return typeof value === "string" ? value : "";
}
export function parseFileDisplayItems(raw: unknown): FileDisplayItem[] {
  const root = record(raw);
  const list = record(root["filesList"]);
  const folders = Array.isArray(list["folders"]) ? list["folders"] : [];
  const files = Array.isArray(root["files"]) ? root["files"] : [];
  const items = [
    ...folders.map((value) => {
      const f = record(value);
      return {
        name: text(f["name"]),
        modified: text(f["modified"]),
        folder: true,
        empty: f["empty"] === true,
        items: parseDocuments(f["items"]),
      };
    }),
    ...files.map((value) => {
      const f = record(value);
      return { name: text(f["name"]), modified: text(f["modified"]), folder: false, empty: false, items: [] };
    }),
  ];
  const order = Array.isArray(list["order"]) ? list["order"] : [];
  return order.flatMap((name) => {
    const item = items.find((item) => item.name && item.name === name);
    return item ? [item] : [];
  });
}
export const FILE_DISPLAY_ITEMS = parseFileDisplayItems(rawData);
