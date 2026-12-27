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
function pulsar(x,y) {
  const a=Math.abs(x), b=Math.abs(y);
  return ((a===1||a===6)&&b>=2&&b<=4) || ((b===1||b===6)&&a>=2&&a<=4);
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
