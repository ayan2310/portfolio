import { GITHUB_URL, nav } from "@/content/profile";
import Slot from "./Slot";

export default function Nav() {
  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-canvas/90 backdrop-blur supports-[backdrop-filter]:bg-canvas/80">
      <div
        data-build="nav"
        className="build-root mx-auto flex max-w-[1120px] flex-wrap items-center justify-between gap-x-6 px-5 sm:h-16 sm:flex-nowrap sm:px-8"
      >
        <Slot cursor="layout" label="logo">
          <a href="#top" className="flex h-14 items-center font-display text-2xl font-bold tracking-tight text-ink sm:h-auto">
            ayan
          </a>
        </Slot>
        <Slot cursor="github" label="button" className="sm:order-last">
          <a href={GITHUB_URL} className="btn btn-secondary btn-sm">
            GitHub
          </a>
        </Slot>
        <Slot cursor="copy" label="nav" className="order-last w-full sm:order-none sm:ml-auto sm:w-auto">
          <nav aria-label="Main">
            <ul className="-mx-2 flex justify-between pb-2 sm:mx-0 sm:justify-end sm:gap-1 sm:pb-0">
              {nav.map((item) => (
                <li key={item.href}>
                  <a href={item.href} className="nav-link">
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </Slot>
      </div>
    </header>
  );
}
