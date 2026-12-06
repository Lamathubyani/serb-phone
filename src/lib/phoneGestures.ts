export function isUnlockSwipe(distance: number, screenHeight: number): boolean {
  return distance > screenHeight * 0.3;
}
