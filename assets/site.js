"use strict";
const select = (s) => document.querySelector(s);
const all = (s) => [...document.querySelectorAll(s)];
const toggle = select(".toggle");
function menu(open) {
  toggle.setAttribute("aria-expanded", String(open));
}
toggle.onclick = () => menu(toggle.getAttribute("aria-expanded") !== "true");
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
    menu(false);
    toggle.focus();
  }
});
document.addEventListener("click", (e) => {
  if (!toggle.contains(e.target)) menu(false);
});
document.addEventListener("focusin", (e) => {
  if (!e.target.closest(".bar")) menu(false);
});
matchMedia("(max-width: 840px)").addEventListener("change", () => menu(false));
if (select('nav a[href="#inicio"]')) {
  function highlight() {
    const links = all('nav a[href^="#"]');
    let current = links[0];
    for (const a of links.slice(1)) {
      if (scrollY > 50 && select(a.hash)?.getBoundingClientRect().top < innerHeight * 0.45) current = a;
    }
    links.forEach((a) =>
      a === current ? a.setAttribute("aria-current", "location") : a.removeAttribute("aria-current"),
    );
  }
  window.addEventListener("scroll", highlight, { passive: true });
  highlight();
}
all(".print").forEach(
  (btn) =>
    (btn.onclick = () => {
      document.body.classList.add("chosen");
      all(".guide").forEach((g) => g.classList.toggle("picked", g === btn.closest(".guide")));
      window.print();
    }),
);
window.addEventListener("afterprint", () => document.body.classList.remove("chosen"));
function pulsar(x, y) {
  const a = Math.abs(x),
    b = Math.abs(y);
  return ((a === 1 || a === 6) && b >= 2 && b <= 4) || ((b === 1 || b === 6) && a >= 2 && a <= 4);
}
all(".life-preview").forEach((canvas) => {
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#06100f";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  const unit = canvas.width / (canvas.width === 710 ? 28 : 51);
  for (let i = -30; i <= 30; i++)
    for (let j = -18; j <= 18; j++) {
      const alive = pulsar(i, j);
      ctx.shadowColor = "#06ffa6";
      ctx.shadowBlur = alive ? 14 : 0;
      ctx.fillStyle = alive ? ((i + j) % 3 === 0 ? "#bcffd5" : "#56f5a2") : "#00241f";
      ctx.fillRect(
        canvas.width / 2 + (i - 0.5) * unit,
        canvas.height / 2 + (j - 0.5) * unit,
        unit - 1,
        unit - 1,
      );
    }
});

// O teclado e a roda avançam uma seção. Em telas pequenas, o conteúdo
// que ultrapassa a área visível continua com a rolagem normal do navegador.
if (document.documentElement.classList.contains("snap-page")) {
  const paging = matchMedia(
    "(min-width: 1001px) and (min-height: 700px) and (orientation: landscape) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
  );
  const panels = all(".cover, .showcase, .fieldwork, .cv-part, footer");
  const root = document.documentElement;
  const stopAt = (section) => {
    const rect = section.getBoundingClientRect();
    const start = scrollY + rect.top - parseFloat(getComputedStyle(section).scrollMarginTop);
    const end = scrollY + rect.bottom - innerHeight;
    return [Math.max(0, Math.round(section.tagName === "FOOTER" ? end : start)), Math.round(end)];
  };
  // Aguarda as fontes locais para que a primeira âncora não desloque o cabeçalho.
  const updatePaging = () => root.classList.toggle("snap-ready", paging.matches);
  document.fonts.ready.then(() => {
    updatePaging();
    paging.addEventListener("change", updatePaging);
  });
  let until = 0,
    last = 0,
    sum = 0;
  function navigate(event) {
    if (!paging.matches) return;
    const wheel = event.type === "wheel";
    if (
      document.querySelector("dialog[open]") ||
      event.defaultPrevented ||
      event.metaKey ||
      event.altKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.target.closest?.("input, select, textarea, [contenteditable], dialog, [role=listbox]")
    )
      return;
    if (!wheel && !["PageDown", "PageUp"].includes(event.key)) return;
    if (wheel && Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;
    const now = performance.now();
    const direction = wheel ? Math.sign(event.deltaY) : event.key === "PageDown" ? 1 : -1;
    const gap = now - last;
    if (wheel) last = now;
    if ((now < until && wheel) || (wheel && gap < 85 && Math.abs(event.deltaY) < 18 && until > 0)) {
      event.preventDefault();
      if (now >= until) until = now + 90;
      return;
    }
    until = 0;
    const bounds = panels.map(stopAt);
    const y = Math.round(scrollY);
    const i = bounds.findLastIndex(([top]) => top <= y + 2);
    if (i < 0) return;
    const [start, end] = bounds[i];
    if (direction > 0 ? y < end - 3 : y > start + 3) return;
    const target = bounds[i + direction];
    if (!target) return;
    event.preventDefault();
    if (wheel) {
      if (gap > 130 || Math.sign(sum) !== direction) sum = 0;
      sum += event.deltaY * (event.deltaMode ? 32 : 1);
      if (Math.abs(sum) < 15) return;
      sum = 0;
    }
    until = now + 540;
    window.scrollTo({
      top: direction > 0 ? target[0] : target[1],
      behavior: "smooth",
    });
  }
  window.addEventListener("wheel", navigate, { passive: false });
  window.addEventListener("keydown", navigate);
}
