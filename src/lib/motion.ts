/* ---------- easing + spring ---------- */

/** Cubic in-out: e(t) = t < 0.5 ? 4t³ : 1 − (−2t + 2)³ / 2 */
export function easeInOutCubic(t: number): number {
  const x = Math.min(1, Math.max(0, t));
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

export type Vec = { x: number; y: number };

/* ---------- reduced motion (live) ---------- */

const RM_QUERY = "(prefers-reduced-motion: reduce)";

export function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia(RM_QUERY).matches;
}

/* ---------- low power ---------- */

type NetworkInformationLike = { saveData?: boolean };

let lowPower = false;
let monitorStart = -1;
let frameSum = 0;
let frameCount = 0;
const lowPowerListeners = new Set<() => void>();

function initLowPower() {
  if (typeof navigator === "undefined") return;
  const conn = (navigator as Navigator & { connection?: NetworkInformationLike }).connection;
  if (conn?.saveData) lowPower = true;
}
initLowPower();

function setLowPower() {
  if (lowPower) return;
  lowPower = true;
  lowPowerListeners.forEach((l) => l());
}

/** Feed frame times from any effect loop; flips low-power if the first 2 s average over 33 ms. */
export function recordFrame(now: number, dt: number): void {
  if (monitorStart < 0) monitorStart = now;
  if (now - monitorStart > 2000) return;
  if (dt > 0 && dt < 1000) {
    frameSum += dt;
    frameCount += 1;
  }
  if (now - monitorStart >= 1900 && frameCount >= 10 && frameSum / frameCount > 33) setLowPower();
}

export function isLowPower(): boolean {
  return lowPower;
}

export function onLowPower(cb: () => void): () => void {
  lowPowerListeners.add(cb);
  return () => lowPowerListeners.delete(cb);
}

/* ---------- rAF loop with pause ---------- */

export type Loop = {
  start(): void;
  stop(): void;
  readonly running: boolean;
};

/**
 * One requestAnimationFrame loop. `tick` gets (now, dt in ms) and returns false to stop itself.
 * The loop never runs while stopped, so callers pause it when the hero is off-screen or hidden.
 */
export function createLoop(tick: (now: number, dt: number) => boolean | void): Loop {
  let id = 0;
  let last = 0;
  let running = false;
  const frame = (now: number) => {
    const dt = last ? now - last : 1000 / 60;
    last = now;
    recordFrame(now, dt);
    if (tick(now, dt) === false) {
      running = false;
      id = 0;
      return;
    }
    if (running) id = requestAnimationFrame(frame);
  };
  return {
    start() {
      if (running) return;
      running = true;
      last = 0;
      id = requestAnimationFrame(frame);
    },
    stop() {
      running = false;
      if (id) cancelAnimationFrame(id);
      id = 0;
    },
    get running() {
      return running;
    },
  };
}

/** Position of `el` relative to `root`, walking offsetParent (layout positions, ignores transforms). */
export function offsetWithin(el: HTMLElement, root: HTMLElement): Vec {
  let x = 0;
  let y = 0;
  let node: HTMLElement | null = el;
  while (node && node !== root) {
    x += node.offsetLeft;
    y += node.offsetTop;
    node = node.offsetParent as HTMLElement | null;
  }
  return { x, y };
}
