import type { ParsedPhotoItem } from "@/types/iphone";
import { arabicDigits } from "./messageTime";
export function photosWithImages(photos: readonly ParsedPhotoItem[]) {
  return photos.filter((photo) => typeof photo.url === "string" && photo.url.trim().length > 0);
}
export function photoCountLabel(count: number): string {
  if (count === 1) return "١ صورة";
  if (count === 2) return "٢ صورتان";
  return `${arabicDigits(count)} ${count >= 3 && count <= 10 ? "صور" : "صورة"}`;
}
