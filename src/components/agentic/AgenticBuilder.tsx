"use client";

/**
 * Builds the whole page with fake cursors as you scroll. Every `[data-build]` group starts as a
 * wireframe of dashed, labelled slots; when it scrolls into view its cursors drag the pieces in.
 * The finished page is server-rendered, so JS off, reduced motion and low power just show it.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { isLowPower, onLowPower, prefersReducedMotion, type Vec } from "@/lib/motion";
import { hidePiece, runTimeline, showPiece, type CursorPlan, type Piece, type Timeline } from "./buildEngine";

const BUILT_KEY = "ayan:agentic-built";
export const REPLAY_EVENT = "ayan:replay";

/** Cursor colours live in the theme (globals.css); the cursors and their slots share them. */
const COLORS: Record<string, string> = {
  layout: "var(--color-cur-layout)",
  copy: "var(--color-cur-copy)",
  style: "var(--color-cur-style)",
  github: "var(--color-cur-github)",
  data: "var(--color-cur-data)",
};

/** Which cursor builds a slot. Phones run only two cursors (layout + github), each carrying more. */
function builderOf(cursor: string): string {
  if (window.innerWidth >= 640) return cursor;
  return cursor === "layout" || cursor === "copy" ? "layout" : "github";
}
const ORDER = ["layout", "copy", "style", "github", "data"];

/** Cursor start corners relative to the group box. */
function startFor(name: string, W: number, H: number): Vec {
  switch (name) {
    case "layout":
      return { x: -30, y: 40 };
    case "copy":
      return { x: W + 20, y: -20 };
    case "style":
      return { x: 0.45 * W, y: H + 40 };
    case "github":
      return { x: W + 20, y: H - 40 };
    default:
      return { x: W + 20, y: -40 };
  }
}

type Group = {
  el: HTMLElement;
  name: string;
  state: "pending" | "building" | "built";
  timeline: Timeline | null;
};

function readStorage(): boolean {
  try {
    return sessionStorage.getItem(BUILT_KEY) === "1";
  } catch {
    return false;
  }
}
function writeStorage(on: boolean) {
  try {
    if (on) sessionStorage.setItem(BUILT_KEY, "1");
    else sessionStorage.removeItem(BUILT_KEY);
  } catch {
    /* storage blocked */
  }
}

function slotsOf(group: HTMLElement): { slot: HTMLElement; el: HTMLElement; cursor: string }[] {
  return Array.from(group.querySelectorAll<HTMLElement>("[data-slot]"))
    .filter((slot) => slot.closest("[data-build]") === group)
    .map((slot) => ({
      slot,
      el: slot.querySelector<HTMLElement>(":scope > [data-piece]")!,
      cursor: slot.dataset.cursor ?? "layout",
    }));
}

/** Drag offset for a piece: the spec value if given, else from the cursor's side of the box. */
function offsetFor(slot: HTMLElement, start: Vec, root: HTMLElement, k: number): Vec {
  if (slot.dataset.dx !== undefined && slot.dataset.dy !== undefined) {
    return { x: Number(slot.dataset.dx) * k, y: Number(slot.dataset.dy) * k };
  }
  const W = root.clientWidth;
  const H = root.clientHeight;
  const cx = slot.offsetLeft + slot.offsetWidth / 2;
  const sx = start.x < 0 ? -1 : start.x > W ? 1 : 0;
  const sy = start.y < 0 ? -1 : start.y > H ? 1 : 0;
  // Mostly sideways (pieces fly in from the cursor's side), a little vertical lift.
  const dx = sx !== 0 ? sx * 240 : cx < W / 2 ? -200 : 200;
  const dy = sy !== 0 ? sy * 70 : 40;
  return { x: dx * k, y: dy * k };
}

function plansFor(group: HTMLElement): { plans: CursorPlan[]; speed: number } {
  const vw = window.innerWidth;
  const mobile = vw < 640;
  const k = mobile ? 0.5 : vw < 1024 ? 0.75 : 1;
  const isHero = group.dataset.build === "hero";
  const W = group.clientWidth;
  const H = group.clientHeight;

  const byCursor = new Map<string, Piece[]>();
  for (const { slot, el, cursor } of slotsOf(group)) {
    const name = builderOf(cursor);
    slot.dataset.builder = name;
    const start = startFor(name, W, H);
    const o = offsetFor(slot, start, group, k);
    const list = byCursor.get(name) ?? [];
    list.push({ slot, el, dx: o.x, dy: o.y });
    byCursor.set(name, list);
  }
  const names = [...byCursor.keys()].sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b));
  const plans = names.map((name, i) => ({
    label: name,
    color: COLORS[name],
    start: startFor(name, W, H),
    // Hero follows the spec delays (0, 250, 500, 800 ms).
    delay: isHero ? [0, 250, 500, 800][i] ?? i * 250 : i * 160,
    pieces: byCursor.get(name)!,
  }));
  // Hero at full spec speed; the rest of the page builds faster so reading is never held up.
  const most = Math.max(...plans.map((p) => p.pieces.length));
  const speed = isHero ? 1 : most > 2 ? 0.5 : 0.62;
  return { plans, speed };
}

export default function AgenticBuilder() {
  const groupsRef = useRef<Group[]>([]);
  const [building, setBuilding] = useState(false);
  const [announce, setAnnounce] = useState("");
  const [runKey, setRunKey] = useState(0);

  const refreshBuilding = useCallback(() => {
    const gs = groupsRef.current;
    setBuilding(gs.some((g) => g.state !== "built"));
    if (gs.length && gs.every((g) => g.state === "built")) {
      writeStorage(true);
      setAnnounce("Page built.");
    }
  }, []);

  const finishGroup = useCallback(
    (g: Group) => {
      if (g.state === "built") return;
      if (g.timeline) g.timeline.finish();
      else {
        for (const s of slotsOf(g.el)) showPiece(s);
        g.state = "built";
        g.el.removeAttribute("data-pending");
      }
      refreshBuilding();
    },
    [refreshBuilding],
  );

  const finishAll = useCallback(() => groupsRef.current.forEach(finishGroup), [finishGroup]);

  useEffect(() => {
    const onReplay = () => {
      writeStorage(false);
      window.scrollTo({ top: 0, behavior: "instant" });
      setAnnounce("");
      setRunKey((k) => k + 1);
    };
    window.addEventListener(REPLAY_EVENT, onReplay);
    return () => window.removeEventListener(REPLAY_EVENT, onReplay);
  }, []);

  useEffect(() => {
    if (prefersReducedMotion() || isLowPower() || readStorage()) {
      // Nothing to build: the server-rendered page is already finished (and `building` starts false).
      groupsRef.current = [];
      return;
    }
    const els = Array.from(document.querySelectorAll<HTMLElement>("[data-build]"));
    const groups: Group[] = els.map((el) => ({ el, name: el.dataset.build ?? "", state: "pending", timeline: null }));
    groupsRef.current = groups;

    // Everything not yet scrolled past becomes a wireframe. Groups already above the viewport stay built.
    for (const g of groups) {
      const r = g.el.getBoundingClientRect();
      if (r.bottom <= 0) {
        g.state = "built";
        continue;
      }
      g.el.setAttribute("data-pending", "");
      for (const s of slotsOf(g.el)) {
        s.slot.dataset.builder = builderOf(s.cursor);
        hidePiece({ ...s, dx: 0, dy: 0 });
      }
    }
    refreshBuilding();

    const start = (g: Group) => {
      if (g.state !== "pending") return;
      g.state = "building";
      const { plans, speed } = plansFor(g.el);
      g.el.setAttribute("data-building", "");
      g.timeline = runTimeline(g.el, plans, {
        speed,
        onDone: () => {
          g.state = "built";
          g.timeline = null;
          g.el.removeAttribute("data-building");
          g.el.removeAttribute("data-pending");
          for (const s of slotsOf(g.el)) s.slot.removeAttribute("data-settled");
          refreshBuilding();
        },
      });
    };

    let ready = false;
    // Enter: start building once the group's top is 15% into the viewport.
    const enter = new IntersectionObserver(
      (entries) => {
        if (!ready) return;
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const g = groups.find((x) => x.el === e.target);
          if (g) start(g);
        }
      },
      { rootMargin: "0px 0px -15% 0px", threshold: 0 },
    );
    // Visibility at all (no margin): a group that scrolls out of view mid-build finishes at once.
    const visible = new Set<Group>();
    const leave = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const g = groups.find((x) => x.el === e.target);
          if (!g) continue;
          if (e.isIntersecting) {
            visible.add(g);
            continue;
          }
          visible.delete(g);
          if (g.state === "building") finishGroup(g);
        }
        startAtBottom();
      },
      { threshold: 0 },
    );

    // The last groups (contact, footer) may never get their top 15% into the viewport, because the
    // page can't scroll that far. Once the page is scrolled to its end, build everything visible.
    const startAtBottom = () => {
      if (!ready) return;
      const end = document.documentElement.scrollHeight - window.innerHeight;
      if (window.scrollY < end - 2) return;
      for (const g of visible) start(g);
    };
    let scrollQueued = false;
    const onScroll = () => {
      if (scrollQueued) return;
      scrollQueued = true;
      requestAnimationFrame(() => {
        scrollQueued = false;
        startAtBottom();
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    for (const g of groups) {
      if (g.state === "built") continue;
      enter.observe(g.el);
      leave.observe(g.el);
    }

    // Keyboard: focus never lands on a hidden or moving piece.
    const onFocus = (e: FocusEvent) => {
      const g = groups.find((x) => x.el.contains(e.target as Node));
      if (g) finishGroup(g);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") finishAll();
    };
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onQuiet = () => {
      if (prefersReducedMotion() || isLowPower()) finishAll();
    };
    document.addEventListener("focusin", onFocus);
    document.addEventListener("keydown", onKey);
    mq.addEventListener("change", onQuiet);
    const offLow = onLowPower(onQuiet);

    let cancelled = false;
    void (document.fonts?.ready ?? Promise.resolve()).then(() => {
      if (cancelled) return;
      ready = true;
      startAtBottom();
      // Re-observe so groups already in view fire now that fonts (and positions) are final.
      for (const g of groups) {
        if (g.state !== "pending") continue;
        enter.unobserve(g.el);
        enter.observe(g.el);
      }
    });

    return () => {
      cancelled = true;
      enter.disconnect();
      leave.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      document.removeEventListener("focusin", onFocus);
      document.removeEventListener("keydown", onKey);
      mq.removeEventListener("change", onQuiet);
      offLow();
      for (const g of groups) {
        g.timeline?.cancel();
        for (const s of slotsOf(g.el)) {
          showPiece(s);
          s.slot.removeAttribute("data-settled");
        }
        g.el.removeAttribute("data-pending");
        g.el.removeAttribute("data-building");
      }
    };
  }, [runKey, refreshBuilding, finishGroup, finishAll]);

  return (
    <>
      {building && (
        <button type="button" onClick={finishAll} className="btn-quiet skip-build fixed right-4 bottom-4 z-50">
          Skip build
        </button>
      )}
      <div aria-live="polite" className="sr-only">
        {announce}
      </div>
    </>
  );
}
