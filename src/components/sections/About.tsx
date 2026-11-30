import Image from "next/image";
import { about } from "@/content/profile";
import type { Profile } from "@/lib/github";
import Slot from "./Slot";

export default function About({ profile }: { profile: Profile }) {
  return (
    <section id="about" aria-labelledby="about-title" className="section border-t border-line/70">
      <div data-build="about" className="build-root container-page grid gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-7">
          <Slot cursor="copy" label="h2" className="w-fit">
            <h2 id="about-title" className="section-title">
              About
            </h2>
          </Slot>
          <Slot cursor="copy" label="avatar · bio" className="mt-8">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
              <Image
                src={profile.avatarUrl}
                alt={`${profile.name}, GitHub avatar`}
                width={96}
                height={96}
                loading="lazy"
                className="size-24 shrink-0 rounded-full border border-line bg-card"
              />
              <p className="max-w-[60ch] text-lg leading-relaxed text-ink-2">{about.copy}</p>
            </div>
          </Slot>
        </div>
        <div className="flex flex-col gap-8 lg:col-span-5 lg:pt-16">
          <Slot cursor="layout" label="facts">
            <dl className="grid gap-4">
              {about.facts.map((f) => (
                <div key={f.label} className="grid gap-1 border-b border-line/70 pb-4 sm:grid-cols-[9rem_1fr] sm:gap-4">
                  <dt className="text-sm font-semibold text-muted">{f.label}</dt>
                  <dd className="text-base text-ink">{f.value}</dd>
                </div>
              ))}
            </dl>
          </Slot>
          <Slot cursor="style" label="chips">
            <ul className="flex flex-wrap gap-2" aria-label="Stack">
              {about.stack.map((s) => (
                <li key={s} className="chip">
                  {s}
                </li>
              ))}
            </ul>
          </Slot>
        </div>
      </div>
    </section>
  );
}
