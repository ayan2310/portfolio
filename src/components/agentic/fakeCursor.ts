/**
 * Fake collaborator cursor: a 14 × 18 SVG arrow plus a name pill. Created imperatively because the
 * timeline engine moves it every frame with `transform` only. Always `aria-hidden`.
 */
export function createFakeCursor(label: string, color: string): HTMLDivElement {
  const el = document.createElement("div");
  el.className = "fake-cursor";
  el.setAttribute("aria-hidden", "true");
  el.style.setProperty("--cursor-color", color);
  el.innerHTML = `<svg width="14" height="18" viewBox="0 0 14 18" focusable="false"><path d="M1 1 L1 15.5 L4.9 11.9 L7.6 17.2 L10 16 L7.4 10.8 L12.6 10.8 Z" style="fill:${color}" stroke="#fff" stroke-width="1.4" stroke-linejoin="round"/></svg><span class="fake-cursor__pill"></span>`;
  (el.querySelector(".fake-cursor__pill") as HTMLSpanElement).textContent = label;
  return el;
}
