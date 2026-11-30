import HeroCopy, { HERO_TITLE_ID } from "../sections/HeroCopy";

/** Server-rendered finished hero; the builder turns it into a wireframe and lets cursors fill it. */
export default function AgenticHero() {
  return (
    <section
      id="top"
      aria-labelledby={HERO_TITLE_ID}
      className="hero relative isolate flex min-h-[88svh] flex-col justify-center overflow-x-clip bg-canvas"
    >
      <div data-build="hero" className="build-root mx-auto w-full max-w-[1120px] px-5 py-16 sm:px-8">
        <HeroCopy />
      </div>
    </section>
  );
}
