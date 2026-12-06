import type { ParsedPhotoItem } from "@/types/iphone";
export function photosWithImages(photos: readonly ParsedPhotoItem[]) {
  return photos.filter((photo) => typeof photo.url === "string" && photo.url.trim().length > 0);
}
export function photoCountLabel(count: number): string {
  if (count === 1) return "1 صورة";
  if (count === 2) return "2 صورتان";
  return `${count} ${count >= 3 && count <= 10 ? "صور" : "صورة"}`;
}
