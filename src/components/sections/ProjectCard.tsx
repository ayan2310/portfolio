import type { Repo } from "@/lib/github";
import { nowCopy, repoBadges } from "@/content/profile";
import Slot, { type CursorName } from "./Slot";

export default function ProjectCard({ repo, cursor }: { repo: Repo; cursor: CursorName }) {
  const copy = nowCopy[repo.nameWithOwner];
  const description = copy?.description ?? repo.description ?? null;
  const badge = repoBadges[repo.nameWithOwner];
  const showStars = repo.stars !== null && !repo.missing;

  const card = (
    <article
      className="project-card relative flex h-full flex-col gap-4 rounded-lg border border-line bg-card p-6"
    >
      <div className="flex flex-wrap items-center gap-2">
        <h4 className="font-display text-[28px] leading-tight font-bold tracking-tight text-ink">{repo.name}</h4>
        {repo.archived && <span className="badge">Archived</span>}
        {badge && <span className="badge">{badge}</span>}
      </div>
      {description && <p className="text-base leading-relaxed text-ink-2">{description}</p>}
      {copy && (
        <ul className="flex flex-wrap gap-2" aria-label="Tags">
          {copy.tags.map((t) => (
            <li key={t} className="chip chip-sm">
              {t}
            </li>
          ))}
        </ul>
      )}
      <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-2 pt-2 text-sm text-muted">
        {repo.language && (
          <span className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="size-3 rounded-full ring-1 ring-ink/15"
              style={{ backgroundColor: repo.languageColor ?? "var(--color-muted)" }}
            />
            {repo.language}
          </span>
        )}
        {showStars && (
          <span>
            <span aria-hidden="true">★ </span>
            {repo.stars}
            <span className="sr-only"> {repo.stars === 1 ? "star" : "stars"}</span>
          </span>
        )}
        {!repo.missing && (
          <a href={repo.url} className="card-link ml-auto font-semibold text-accent">
            View repo<span className="sr-only">: {repo.name}</span>
            <span aria-hidden="true"> →</span>
          </a>
        )}
      </div>
    </article>
  );

  return (
    <Slot as="li" cursor={cursor} label="card" className="rounded-lg">
      {card}
    </Slot>
  );
}
