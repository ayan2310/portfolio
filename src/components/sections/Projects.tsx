import type { Repo } from "@/lib/github";
import ProjectCard from "./ProjectCard";
import Slot, { type CursorName } from "./Slot";

const NOW: CursorName[] = ["data", "layout", "style"];
const EARLIER: CursorName[] = ["data", "layout"];

export default function Projects({ now, earlier }: { now: Repo[]; earlier: Repo[] }) {
  return (
    <section id="projects" aria-labelledby="projects-title" className="section border-t border-line/70">
      <div className="container-page">
        <div data-build="projects-now" className="build-root">
          <Slot cursor="github" label="h2" className="w-fit">
            <h2 id="projects-title" className="section-title">
              Projects
            </h2>
          </Slot>
          <Slot cursor="github" label="h3" className="mt-10 w-fit">
            <h3 className="group-title">Now</h3>
          </Slot>
          <ul className="mt-4 grid gap-4 md:grid-cols-2">
            {now.map((r, i) => (
              <ProjectCard key={r.nameWithOwner} repo={r} cursor={NOW[i % NOW.length]} />
            ))}
          </ul>
        </div>

        <div data-build="projects-earlier" className="build-root mt-14">
          <Slot cursor="github" label="h3" className="w-fit">
            <h3 className="group-title">Earlier</h3>
          </Slot>
          <ul className="mt-4 grid gap-4 md:grid-cols-2">
            {earlier.map((r, i) => (
              <ProjectCard key={r.nameWithOwner} repo={r} cursor={EARLIER[i % EARLIER.length]} />
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
