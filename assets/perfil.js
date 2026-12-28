"use strict";
(() => {
  const chapters = [...document.querySelectorAll(".cv-index a")];
  const parts = chapters.map((link) => document.querySelector(link.hash));
  const bar = document.querySelector(".cv-index");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let active = null;
  // Calcula a primeira tela e desconta apenas a altura da barra nas demais.
  const header = document.querySelector("header");
  const banner = document.querySelector(".cv-banner");
  const menu = document.querySelector(".cv-menu");
  function measure() {
    const intro = header.offsetHeight + banner.offsetHeight + menu.offsetHeight;
    document.body.style.setProperty("--intro", intro + "px");
    document.body.style.setProperty("--menu-h", menu.offsetHeight + "px");
  }
  measure();
  if ("ResizeObserver" in window) {
    const observer = new ResizeObserver(measure);
    for (const node of [header, banner, menu]) observer.observe(node);
  } else window.addEventListener("resize", measure);
  function follow() {
    const limit = Math.max(innerHeight * 0.28, bar.offsetHeight + 24);
    const visible = parts.filter((part) => part.getBoundingClientRect().top <= limit).at(-1);
    const current =
      scrollY + innerHeight >= document.documentElement.scrollHeight - 2
        ? chapters.at(-1)
        : chapters[parts.indexOf(visible)] || chapters[0];
    if (active === current) return;
    active?.removeAttribute("aria-current");
    parts.forEach((part, index) => part.classList.toggle("current", chapters[index] === current));
    current.setAttribute("aria-current", "location");
    active = current;
    if (bar.scrollWidth > bar.clientWidth) {
      const left = active.offsetLeft + (active.offsetWidth - bar.clientWidth) / 2;
      bar.scrollTo({ left, behavior: motion.matches ? "auto" : "smooth" });
    }
  }
  window.addEventListener("scroll", follow, { passive: true });
  window.addEventListener("resize", () => {
    active?.removeAttribute("aria-current");
    active = null;
    follow();
  });
  if (!motion.matches && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries)
        if (isIntersecting) {
          target.classList.add("entered");
          observer.unobserve(target);
        }
    });
    parts.forEach((part) => observer.observe(part));
  }
  const form = document.querySelector(".ac-tools"),
    status = document.querySelector(".ac-status"),
    count = document.querySelector("#contagem"),
    clear = document.querySelector("#limpar");
  const search = document.querySelector("#consulta"),
    category = document.querySelector("#categoria"),
    year = document.querySelector("#ano");
  const list = document.querySelector("#registros"),
    pager = document.querySelector(".pager"),
    [prev, next] = pager.querySelectorAll("button");
  const normalize = (value) =>
    value
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/\s+/g, " ")
      .trim();
  const records = [...list.querySelectorAll("details")].map((item) => {
    const [start, end = start] = item.dataset.years.split("–").map(Number);
    const area = item.dataset.area;
    const description = normalize(
      category.options[Number(area) + 1].text +
        " " +
        item.textContent +
        " " +
        Array.from({ length: end - start + 1 }, (_, i) => i + start).join(" "),
    );
    return { item, start, end, area, description };
  });
  let page = 0;
  const size = 5;
  function render() {
    const words = normalize(search.value).split(" ");
    const filtered = records.filter(
      ({ start, end, area, description }) =>
        (!year.value || (start <= Number(year.value) && end >= Number(year.value))) &&
        (!category.value || area === category.value) &&
        words.every((w) => description.includes(w)),
    );
    const first = page * size;
    const selected = new Set(filtered.slice(first, first + size));
    for (const record of records) {
      record.item.hidden = !selected.has(record);
      if (record.item.hidden) record.item.open = false;
    }
    const total = filtered.length;
    count.textContent = total
      ? first +
        1 +
        "–" +
        Math.min(total, first + size) +
        " de " +
        total +
        (total === 1 ? " registro" : " registros")
      : "Nenhum resultado. Tente outro termo ou ano.";
    pager.hidden = total <= size;
    pager.querySelector("span").textContent = "Página " + (page + 1) + " de " + Math.ceil(total / size);
    prev.disabled = page === 0;
    next.disabled = first + size >= total;
    clear.hidden = !(search.value || category.value || year.value);
  }
  function resetPage() {
    page = 0;
    render();
  }
  search.addEventListener("input", resetPage);
  for (const control of [category, year]) control.addEventListener("change", resetPage);
  clear.addEventListener("click", () => {
    search.value = category.value = year.value = "";
    resetPage();
    search.focus();
  });
  function turn(step) {
    page += step;
    render();
    list.querySelector("details:not([hidden]) summary").focus({ preventScroll: true });
    if (list.getBoundingClientRect().top < menu.offsetHeight) list.scrollIntoView({ block: "start" });
  }
  prev.addEventListener("click", () => turn(-1));
  next.addEventListener("click", () => turn(1));
  form.hidden = status.hidden = false;
  render();
  follow();
})();
