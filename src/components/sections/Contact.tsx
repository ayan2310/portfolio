import { EMAIL, GITHUB_URL, contact } from "@/content/profile";
import Slot from "./Slot";

export default function Contact() {
  return (
    <section id="contact" aria-labelledby="contact-title" className="section border-t border-line/70">
      <div data-build="contact" className="build-root container-page flex flex-col items-center text-center">
        <Slot cursor="copy" label="h2">
          <h2
            id="contact-title"
            className="font-display text-[40px] leading-none font-bold tracking-[-0.03em] text-ink sm:text-[64px]"
          >
            {contact.heading}
          </h2>
        </Slot>
        <Slot cursor="copy" label="line" className="mt-5">
          <p className="max-w-[46ch] text-lg text-ink-2">{contact.line}</p>
        </Slot>
        <Slot cursor="style" label="buttons" className="mt-8">
          <div className="flex flex-wrap justify-center gap-3">
            <a href={`mailto:${EMAIL}`} className="btn btn-primary break-all">
              {EMAIL}
            </a>
            <a href={GITHUB_URL} className="btn btn-secondary">
              GitHub
            </a>
          </div>
        </Slot>
      </div>
    </section>
  );
}
