import { useEffect, useSyncExternalStore } from "react";

/**
 * The space the phone can really use: the visible viewport (browser toolbars, keyboard,
 * split view) minus any bar or banner that something outside the app pins to the top or
 * bottom of the page (a preview banner, an editor toolbar). The phone is laid out inside
 * what is left, so nothing it shows sits underneath those bars.
 */
export interface StageInsets {
  /** Visible viewport height in CSS pixels. */
  height: number;
  /** Visible viewport width in CSS pixels. */
  width: number;
  /** Height covered by pinned bars along the top edge. */
  top: number;
  /** Height covered by pinned bars along the bottom edge. */
  bottom: number;
}

const STAGE_SELECTOR = "[data-phone-stage]";
/** A bar must span this share of the width to count as covering the stage. */
const MIN_BAR_WIDTH = 0.5;
/** Only bars hugging an edge count; floating dialogs in the middle are left alone. */
const EDGE_TOLERANCE = 24;
/** Never give up more than this share of the height to bars, so the phone stays usable. */
const MAX_COVER = 0.4;

const fallback: StageInsets = { height: 0, width: 0, top: 0, bottom: 0 };
let current: StageInsets = fallback;
const listeners = new Set<() => void>();

function isOurs(element: Element): boolean {
  // The phone itself and the app's own toast region never push the phone around.
  return Boolean(
    element.closest(STAGE_SELECTOR) || element.closest("[aria-label^='Notifications']"),
  );
}

function measure(): StageInsets {
  const vv = window.visualViewport;
  const width = Math.round(Math.min(window.innerWidth, vv?.width ?? window.innerWidth));
  const height = Math.round(Math.min(window.innerHeight, vv?.height ?? window.innerHeight));
  const offsetTop = Math.round(vv?.offsetTop ?? 0);
  let top = 0;
  let bottom = 0;
  // Walk the page but skip the phone's own subtree entirely: only outside bars matter.
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_ELEMENT, {
    acceptNode: (node) =>
      isOurs(node as Element) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT,
  });
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const element = node as Element;
    const style = getComputedStyle(element);
    if (style.position !== "fixed" && style.position !== "sticky") continue;
    if (style.display === "none" || style.visibility === "hidden" || Number(style.opacity) === 0)
      continue;
    const rect = element.getBoundingClientRect();
    if (rect.width < width * MIN_BAR_WIDTH || rect.height <= 0) continue;
    const rectTop = rect.top - offsetTop;
    const rectBottom = rect.bottom - offsetTop;
    if (rectTop <= EDGE_TOLERANCE && rectBottom > 0) top = Math.max(top, rectBottom);
    else if (rectBottom >= height - EDGE_TOLERANCE && rectTop < height)
      bottom = Math.max(bottom, height - rectTop);
  }
  const limit = height * MAX_COVER;
  return {
    width,
    height,
    top: Math.round(Math.min(top, limit)),
    bottom: Math.round(Math.min(bottom, limit)),
  };
}

function apply(next: StageInsets) {
  const root = document.documentElement.style;
  root.setProperty("--stage-height", `${next.height}px`);
  root.setProperty("--stage-top", `${next.top}px`);
  root.setProperty("--stage-bottom", `${next.bottom}px`);
}

let frame = 0;
function schedule() {
  if (frame) return;
  frame = requestAnimationFrame(() => {
    frame = 0;
    const next = measure();
    if (
      next.width === current.width &&
      next.height === current.height &&
      next.top === current.top &&
      next.bottom === current.bottom
    )
      return;
    current = next;
    apply(next);
    for (const listener of listeners) listener();
  });
}

let started = false;
function start() {
  if (started || typeof window === "undefined") return;
  started = true;
  current = measure();
  apply(current);
  window.addEventListener("resize", schedule);
  window.addEventListener("orientationchange", schedule);
  window.visualViewport?.addEventListener("resize", schedule);
  window.visualViewport?.addEventListener("scroll", schedule);
  // Bars that appear, disappear or change size later (a banner closed, a toolbar opened).
  new MutationObserver((records) => {
    if (records.some((record) => !(record.target instanceof Element) || !isOurs(record.target)))
      schedule();
  }).observe(document.body, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ["style", "class", "hidden"],
  });
}

function subscribe(listener: () => void) {
  start();
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Read the measured stage, or null before the first browser measurement. */
export function useStageInsets(): StageInsets | null {
  const value = useSyncExternalStore(
    subscribe,
    () => current,
    () => fallback,
  );
  useEffect(() => {
    start();
    schedule();
  }, []);
  return value.height > 0 ? value : null;
}

/** Synchronous read for layout effects that run before React re-renders. */
export function readStageInsets(): StageInsets {
  if (typeof window === "undefined") return fallback;
  start();
  return current;
}
