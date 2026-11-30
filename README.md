# portfolio

Muhammad Ayan's portfolio: **https://ayan.lpuehringer.dev**

The page starts as a dashed wireframe. As you scroll, labelled collaborator cursors drag each
section's pieces into place (Skip build or Esc to finish, "Replay the build" in the footer).
Without JavaScript, with reduced motion or on low-power devices, the finished page shows at once.

Next.js (App Router), TypeScript strict, Tailwind CSS v4, zod. No animation library.

## Develop

```bash
pnpm install
pnpm dev          # http://localhost:3000
```

Page copy lives in `src/content/profile.ts`; colours are tokens in `src/app/globals.css` (`@theme`,
with WCAG contrast noted). GitHub data (profile, stars, languages) is fetched at build time and
refreshed daily (ISR); `src/content/github-fallback.json` is used when GitHub can't be reached.
`GITHUB_TOKEN` (classic, no scopes) is optional: with it, pinned repos come from GraphQL; without
it, everything comes from unauthenticated REST.

## Deploy

Hosted on the R740 homelab, CT 105 (`web`, SSH alias `me`): a systemd service
(`ayan-portfolio`, Node, `127.0.0.1:3000`) behind Caddy on `:8081`, published through
Cloudflare Tunnel `r740` as `ayan.lpuehringer.dev`.

```bash
./deploy/deploy.sh          # build here, rsync the standalone server, restart, health check
./deploy/setup-server.sh    # one-time (idempotent): Node, service user, unit, Caddy site
```

The container has 512 MB of RAM, so the build runs on the laptop. A token for the server goes in
`/etc/ayan-portfolio.env` as `GITHUB_TOKEN=...` (then `systemctl restart ayan-portfolio`).

`Dockerfile` and `docker-compose.yml` are a portable alternative for hosts with more memory.
