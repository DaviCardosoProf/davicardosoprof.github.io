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
const search = select("input[type=search]");
if (search) {
  const clean = (s) =>
    s
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();
  let active = "";
  function filter() {
    const query = clean(search.value);
    const cards = all(".card");
    cards.forEach((a) => {
      const content = clean(a.textContent + " " + a.dataset.key);
      a.hidden = !a.dataset.key.includes(active) || !content.includes(query);
    });
    select(".empty").hidden = cards.some((a) => !a.hidden);
  }
  search.oninput = filter;
  all("[data-filter]").forEach(
    (btn) =>
      (btn.onclick = () => {
        active = btn.dataset.filter;
        all("[data-filter]").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
        filter();
      }),
  );
  select(".clear").onclick = () => {
    search.value = "";
    select("[data-filter]").click();
    search.focus();
  };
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
const modal = select("#playbox");
if (modal) {
  select(".close").onclick = () => modal.close();
  select("#open").onclick = () => {
    if (!select("#round").children.length) setup();
    modal.showModal();
  };
}
function constellation(x, y) {
  let a = Math.min(Math.abs(x), Math.abs(y)),
    b = Math.max(Math.abs(x), Math.abs(y));
  return (
    ((b === 3 || b === 10 || b === 15) && a <= 1) ||
    (b === 5 && a === 5) ||
    ((a === b - 1 || a === b - 3) && b > 2 && b < 10) ||
    (a === 0 && b < 3) ||
    (a === 2 && b === 4) ||
    ((a === 7 || a === 9) && b === 12) ||
    ((a === 2 || a === 4 || a === 6) && b === 8) ||
    (b === 14 && a === 2) ||
    (a === 4 && b === 13) ||
    (b === 11 && a === 5) ||
    (a === b && (b === 10 || b === 14)) ||
    (b === 6 && a === 0) ||
    (b === 9 && a === 4) ||
    (b === 18 && a <= 1) ||
    (b === 17 && a === 2)
  );
}
all(".life-preview").forEach((canvas) => {
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#001a17";
  ctx.fillRect(0, 0, 710, 420);
  for (let i = -30; i <= 30; i++)
    for (let j = -18; j <= 18; j++) {
      const alive = constellation(i, j);
      ctx.shadowColor = "#06ffa6";
      ctx.shadowBlur = alive ? 14 : 0;
      ctx.fillStyle = alive ? ((i + j) % 3 === 0 ? "#bcffd5" : "#34f89b") : "#00241f";
      ctx.fillRect(350 + i * 12, 204 + j * 12, 11, 11);
    }
});
