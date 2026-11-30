import { hero } from "@/content/profile";
import Slot from "./Slot";

export const HERO_TITLE_ID = "hero-title";

/** Finished hero copy, server-rendered: the H1 is the LCP element. Offsets follow the spec table. */
export default function HeroCopy() {
  return (
    <div className="flex max-w-[560px] flex-col gap-5 lg:max-w-[640px]">
      <Slot cursor="layout" label="kicker · h1 · line" dx={-240} dy={-20}>
        <p className="text-sm font-semibold tracking-wide text-muted">{hero.kicker}</p>
        <h1
          id={HERO_TITLE_ID}
          className="mt-3 font-display text-[length:var(--hero-h1)] leading-[0.95] font-bold tracking-[-0.03em] text-ink"
        >
          {hero.title}
        </h1>
        <p className="mt-5 max-w-[34ch] text-xl leading-snug text-ink-2">{hero.line}</p>
      </Slot>
      <Slot cursor="copy" label="ask" dx={300} dy={30}>
        <p className="flex items-start gap-3 text-xl font-semibold text-accent sm:text-[28px] sm:leading-tight">
          <span aria-hidden="true" className="mt-[0.45em] inline-block size-2.5 shrink-0 rounded-full bg-accent" />
          {hero.ask}
        </p>
      </Slot>
      <Slot cursor="style" label="buttons" dx={-200} dy={80}>
        <div className="flex flex-wrap gap-3">
          <a href={hero.primary.href} className="btn btn-primary">
            {hero.primary.label}
          </a>
          <a href={hero.secondary.href} className="btn btn-secondary" rel="me">
            {hero.secondary.label}
          </a>
        </div>
      </Slot>
      <Slot cursor="github" label="wins line" dx={320} dy={60}>
        <p className="text-sm text-muted">{hero.winsLine}</p>
      </Slot>
    </div>
  );
}
