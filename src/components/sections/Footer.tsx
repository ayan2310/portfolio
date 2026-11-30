import type { ReactNode } from "react";
import Slot from "./Slot";

function formatDate(iso: string): string {
  const d = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
}

export default function Footer({ fetchedAt, extra }: { fetchedAt: string; extra?: ReactNode }) {
  return (
    <footer className="border-t border-line/70">
      <div
        data-build="footer"
        className="build-root container-page flex flex-col items-start gap-3 py-10 pb-24 sm:flex-row sm:items-center sm:justify-between sm:pb-10"
      >
        <Slot cursor="github" label="footer">
          <p className="text-sm text-muted">
            © 2026 Muhammad Ayan · Made in Linz · Data from GitHub, updated{" "}
            <time dateTime={fetchedAt}>{formatDate(fetchedAt)}</time>
          </p>
        </Slot>
        {extra}
      </div>
    </footer>
  );
}
