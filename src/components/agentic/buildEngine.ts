/**
 * Cursor timeline engine: fake cursors fly to pieces waiting outside their slots, grab them and
 * drag them in. Only `transform` and `opacity` are animated; slot positions are read once with
 * offsetLeft/offsetTop relative to the build root.
 */
import { createLoop, easeInOutCubic, offsetWithin, type Vec } from "@/lib/motion";
import { createFakeCursor } from "./fakeCursor";

export const FLY = 520;
export const DRAG = 760;
export const HOLD = 180;
export const EXIT = 600;
const GRAB: Vec = { x: 14, y: 10 };
const DRAG_SHADOW = "0 12px 26px rgb(18 26 51 / 0.2)";

export type Piece = { el: HTMLElement; slot: HTMLElement; dx: number; dy: number };

export type CursorPlan = {
  label: string;
  color: string;
  start: Vec;
  delay: number;
  pieces: Piece[];
};

export type Timeline = {
  /** Jump to the end state now; fires onDone. */
  finish(): void;
  /** Tear down without firing onDone (pieces are left finished). */
  cancel(): void;
};

export function hidePiece(p: Piece): void {
  p.el.style.opacity = "0";
  p.el.style.transform = `translate3d(${p.dx}px, ${p.dy}px, 0) rotate(-2deg)`;
  // Not clickable while invisible or moving. Still focusable: focusing finishes the group at once.
  p.el.style.pointerEvents = "none";
  p.slot.removeAttribute("data-settled");
}

export function showPiece(p: Pick<Piece, "el" | "slot">): void {
  p.el.style.opacity = "";
  p.el.style.transform = "";
  p.el.style.boxShadow = "";
  p.el.style.willChange = "";
  p.el.style.pointerEvents = "";
  p.slot.setAttribute("data-settled", "");
}

export function runTimeline(
  root: HTMLElement,
  plans: CursorPlan[],
  opts: { speed?: number; onDone: () => void },
): Timeline {
  const k = opts.speed ?? 1;
  const fly = FLY * k;
  const drag = DRAG * k;
  const hold = HOLD * k;
  const exit = EXIT * k;

  type Step = { piece: Piece; t0: number; grab: Vec; landed: Vec };
  const tracks = plans.map((plan) => {
    const el = createFakeCursor(plan.label, plan.color);
    root.appendChild(el);
    let t = plan.delay;
    const steps: Step[] = plan.pieces.map((piece) => {
      hidePiece(piece);
      piece.el.style.willChange = "transform, opacity";
      const o = offsetWithin(piece.slot, root);
      const step = {
        piece,
        t0: t,
        grab: { x: o.x + piece.dx + GRAB.x, y: o.y + piece.dy + GRAB.y },
        landed: { x: o.x + GRAB.x, y: o.y + GRAB.y },
      };
      t += fly + drag + hold;
      return step;
    });
    return { plan, el, steps, exitAt: t, end: t + exit };
  });
  const total = Math.max(0, ...tracks.map((tr) => tr.end));

  const lerp = (a: Vec, b: Vec, u: number): Vec => ({ x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u });
  const place = (el: HTMLElement, p: Vec) => (el.style.transform = `translate3d(${p.x}px, ${p.y}px, 0)`);

  const render = (t: number) => {
    for (const tr of tracks) {
      let pos = tr.plan.start;
      for (const st of tr.steps) {
        const { piece } = st;
        if (t < st.t0) break;
        if (t < st.t0 + fly) {
          // Fly to the grab point; the piece fades in where it waits.
          const u = easeInOutCubic((t - st.t0) / fly);
          pos = lerp(pos, st.grab, u);
          piece.el.style.opacity = String(u);
          break;
        }
        if (t < st.t0 + fly + drag) {
          const u = easeInOutCubic((t - st.t0 - fly) / drag);
          const r = 1 - u;
          piece.el.style.opacity = "1";
          piece.el.style.transform = `translate3d(${piece.dx * r}px, ${piece.dy * r}px, 0) rotate(${-2 * r}deg)`;
          piece.el.style.boxShadow = DRAG_SHADOW;
          pos = lerp(st.grab, st.landed, u);
          break;
        }
        // Hold: piece is in its slot; the dashed outline fades out via CSS.
        if (!piece.slot.hasAttribute("data-settled")) showPiece(piece);
        pos = st.landed;
      }
      const last = tr.steps[tr.steps.length - 1];
      if (last && t >= tr.exitAt) pos = lerp(last.landed, tr.plan.start, easeInOutCubic((t - tr.exitAt) / exit));
      place(tr.el, pos);
    }
  };

  let clock = 0;
  let over = false;
  const teardown = () => {
    over = true;
    loop.stop();
    for (const tr of tracks) {
      for (const st of tr.steps) showPiece(st.piece);
      tr.el.remove();
    }
  };

  const loop = createLoop((_now, dt) => {
    // Own clock with a capped step: a hidden tab resumes where it left off.
    clock += Math.min(dt, 50);
    render(clock);
    if (clock >= total) {
      teardown();
      opts.onDone();
      return false;
    }
  });
  render(0);
  loop.start();

  return {
    finish() {
      if (over) return;
      teardown();
      opts.onDone();
    },
    cancel() {
      if (!over) teardown();
    },
  };
}
