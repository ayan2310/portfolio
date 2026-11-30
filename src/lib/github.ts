import "server-only";
import { z } from "zod";
import fallbackJson from "@/content/github-fallback.json";

export const EXCLUDED_REPOS = ["ayan2310/ayan-music-bot"];

const LOGIN = "ayan2310";
const TIMEOUT_MS = 5000;
const REVALIDATE = 86400;
/** Current projects not (necessarily) pinned; fetched one by one over REST. */
const NOW_REST = ["LPuehringerStudent/LeoWay", "LPuehringerStudent/ByteBrawl"];

/* ---------- schemas ---------- */

const RepoSchema = z.object({
  nameWithOwner: z.string(),
  name: z.string(),
  url: z.string().url(),
  description: z.string().nullable().optional(),
  stars: z.number().int().nonnegative().nullable(),
  language: z.string().nullable(),
  languageColor: z.string().nullable(),
  archived: z.boolean(),
  /** Set when GitHub answered 404: card stays, link and stars are hidden. */
  missing: z.boolean().optional(),
});
export type Repo = z.infer<typeof RepoSchema>;

const ProfileSchema = z.object({
  login: z.string(),
  name: z.string(),
  bio: z.string(),
  company: z.string(),
  location: z.string(),
  avatarUrl: z.string().url(),
  htmlUrl: z.string().url(),
  followers: z.number().int(),
  following: z.number().int(),
  publicRepos: z.number().int(),
});
export type Profile = z.infer<typeof ProfileSchema>;

const FallbackSchema = z.object({
  fetchedAt: z.string(),
  profile: ProfileSchema,
  now: z.array(RepoSchema),
  earlier: z.array(RepoSchema),
});

const RestUserSchema = z.object({
  name: z.string().nullable(),
  bio: z.string().nullable(),
  company: z.string().nullable(),
  location: z.string().nullable(),
  avatar_url: z.string().url(),
  html_url: z.string().url(),
  followers: z.number().int(),
  following: z.number().int(),
  public_repos: z.number().int(),
});

const RestRepoSchema = z.object({
  full_name: z.string(),
  name: z.string(),
  html_url: z.string().url(),
  description: z.string().nullable(),
  stargazers_count: z.number().int(),
  language: z.string().nullable(),
  archived: z.boolean(),
});

const PinnedSchema = z.object({
  data: z.object({
    user: z.object({
      pinnedItems: z.object({
        nodes: z.array(
          z.object({
            name: z.string(),
            nameWithOwner: z.string(),
            description: z.string().nullable(),
            url: z.string().url(),
            stargazerCount: z.number().int(),
            isArchived: z.boolean(),
            primaryLanguage: z.object({ name: z.string(), color: z.string().nullable() }).nullable(),
          }),
        ),
      }),
    }),
  }),
});

export type GithubData = {
  fetchedAt: string;
  live: boolean;
  profile: Profile;
  now: Repo[];
  earlier: Repo[];
};

/* ---------- fetch helpers ---------- */

class GithubError extends Error {
  constructor(
    message: string,
    readonly status?: number,
  ) {
    super(message);
  }
}

function headers(token: string | undefined): HeadersInit {
  return {
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "ayan-portfolio",
    Accept: "application/vnd.github+json",
  };
}

async function githubFetch(url: string, token: string | undefined, init?: RequestInit): Promise<unknown> {
  const res = await fetch(url, {
    ...init,
    headers: { ...headers(token), ...(init?.headers ?? {}) },
    signal: AbortSignal.timeout(TIMEOUT_MS),
    next: { revalidate: REVALIDATE },
  });
  if (!res.ok) {
    // A 200 with x-ratelimit-remaining: 0 is still good data; only failed calls fall back.
    const limited = res.headers.get("x-ratelimit-remaining") === "0";
    throw new GithubError(`${limited ? "rate limit exhausted" : `HTTP ${res.status}`} (${url})`, res.status);
  }
  return res.json();
}

const fallback = FallbackSchema.parse(fallbackJson);

/** Keep the fallback value when GitHub returns null or an empty string. */
function pick<T>(live: T | null | undefined, base: T): T {
  if (live === null || live === undefined) return base;
  if (typeof live === "string" && live.trim() === "") return base;
  return live;
}

/** GitHub REST does not return language colours; reuse the known one when the language matches. */
function colourFor(language: string | null, base: Repo): string | null {
  if (!language) return null;
  return language === base.language ? base.languageColor : null;
}

function sortGroup(repos: Repo[]): Repo[] {
  return repos
    .map((repo, index) => ({ repo, index }))
    .sort((a, b) => (b.repo.stars ?? 0) - (a.repo.stars ?? 0) || a.index - b.index)
    .map(({ repo }) => repo);
}

function withoutExcluded(repos: Repo[]): Repo[] {
  return repos.filter((r) => !EXCLUDED_REPOS.includes(r.nameWithOwner));
}

/* ---------- main ---------- */

export async function getGithubData(): Promise<GithubData> {
  const token = process.env.GITHUB_TOKEN?.trim() || undefined;
  // With a token: pinned repos via GraphQL (needs auth) + the two unpinned current projects via REST.
  // Without one: every shown repo via unauthenticated REST (60 requests/h per IP; a daily refresh
  // uses 6), so the data stays live either way.
  const restRepos = token
    ? NOW_REST
    : [...fallback.now, ...fallback.earlier].map((r) => r.nameWithOwner).filter((n) => !EXCLUDED_REPOS.includes(n));
  if (!token) {
    console.warn("[github] GITHUB_TOKEN is not set: using unauthenticated REST, no pinned-repo query");
  }

  const warnings: string[] = [];
  const warn = (what: string, err: unknown) =>
    warnings.push(`${what}: ${err instanceof Error ? err.message : String(err)}`);

  const [userRes, pinnedRes, ...nowRes] = await Promise.allSettled([
    githubFetch(`https://api.github.com/users/${LOGIN}`, token).then((j) => RestUserSchema.parse(j)),
    (token
      ? githubFetch("https://api.github.com/graphql", token, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        query: `query { user(login: "${LOGIN}") { pinnedItems(first: 6, types: REPOSITORY) { nodes { ... on Repository { name nameWithOwner description url stargazerCount isArchived primaryLanguage { name color } } } } } }`,
      }),
        }).then((j) => PinnedSchema.parse(j))
      : Promise.resolve(null)),
    ...restRepos.map((full) =>
      githubFetch(`https://api.github.com/repos/${full}`, token).then((j) => RestRepoSchema.parse(j)),
    ),
  ]);

  let anyLive = false;

  // Profile: live over fallback, field by field.
  let profile = fallback.profile;
  if (userRes.status === "fulfilled") {
    const u = userRes.value;
    anyLive = true;
    profile = {
      ...profile,
      name: pick(u.name, profile.name),
      bio: pick(u.bio, profile.bio),
      company: pick(u.company, profile.company),
      location: pick(u.location, profile.location),
      avatarUrl: pick(u.avatar_url, profile.avatarUrl),
      htmlUrl: pick(u.html_url, profile.htmlUrl),
      followers: u.followers,
      following: u.following,
      publicRepos: u.public_repos,
    };
  } else warn("profile", userRes.reason);

  // Pinned repos (GraphQL), keyed by nameWithOwner. Unknown pinned repos are ignored on purpose:
  // the page only shows the projects listed in the prompt.
  const pinned = new Map<string, Partial<Repo>>();
  if (pinnedRes.status === "fulfilled" && pinnedRes.value) {
    anyLive = true;
    for (const n of pinnedRes.value.data.user.pinnedItems.nodes) {
      if (EXCLUDED_REPOS.includes(n.nameWithOwner)) continue;
      pinned.set(n.nameWithOwner, {
        description: n.description,
        url: n.url,
        stars: n.stargazerCount,
        language: n.primaryLanguage?.name ?? null,
        languageColor: n.primaryLanguage?.color ?? null,
        archived: n.isArchived,
      });
    }
  } else if (pinnedRes.status === "rejected") warn("pinned repos", pinnedRes.reason);

  // Repos over REST.
  const rest = new Map<string, Partial<Repo>>();
  restRepos.forEach((full, i) => {
    const r = nowRes[i];
    if (r.status === "fulfilled") {
      anyLive = true;
      rest.set(full, {
        description: r.value.description,
        url: r.value.html_url,
        stars: r.value.stargazers_count,
        language: r.value.language,
        archived: r.value.archived,
      });
    } else if (r.reason instanceof GithubError && r.reason.status === 404) {
      anyLive = true;
      rest.set(full, { missing: true });
    } else warn(full, r.reason);
  });

  const merge = (repo: Repo): Repo => {
    const live = pinned.get(repo.nameWithOwner) ?? rest.get(repo.nameWithOwner);
    if (!live) return repo;
    if (live.missing) return { ...repo, missing: true, stars: null };
    const language = live.language !== undefined ? live.language : repo.language;
    return {
      ...repo,
      description: pick(live.description, repo.description ?? null),
      url: pick(live.url, repo.url),
      stars: live.stars ?? repo.stars,
      language,
      languageColor: live.languageColor ?? colourFor(language, repo),
      archived: live.archived ?? repo.archived,
    };
  };

  if (warnings.length) {
    console.warn(`[github] using fallback for: ${warnings.join("; ")}`);
  }

  return {
    fetchedAt: anyLive ? new Date().toISOString().slice(0, 10) : fallback.fetchedAt,
    live: anyLive,
    profile,
    now: sortGroup(withoutExcluded(fallback.now).map(merge)),
    earlier: sortGroup(withoutExcluded(fallback.earlier).map(merge)),
  };
}
