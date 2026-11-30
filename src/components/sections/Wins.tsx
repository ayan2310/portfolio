import { achievements } from "@/content/profile";
import Slot, { type CursorName } from "./Slot";

const TILE_CURSORS: CursorName[] = ["layout", "style", "layout", "style"];

export default function Wins() {
  return (
    <section id="wins" aria-labelledby="wins-title" className="section">
      <div data-build="wins" className="build-root container-page">
        <Slot cursor="copy" label="h2" className="w-fit">
          <h2 id="wins-title" className="section-title">
            Wins
          </h2>
        </Slot>
        <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {achievements.map((a, i) => (
            <Slot key={a.full} as="li" cursor={TILE_CURSORS[i]} label="win" className="rounded-lg">
              <div className="flex h-full flex-col gap-3 rounded-lg border border-line bg-card p-6">
                <span className="sr-only">{a.full}</span>
                <span aria-hidden="true" className="font-display text-[40px] leading-none font-bold tracking-tight text-accent">
                  {a.placing}
                </span>
                <span aria-hidden="true" className="text-base leading-snug text-ink-2">
                  {a.event}
                </span>
              </div>
            </Slot>
          ))}
        </ol>
      </div>
    </section>
  );
}
