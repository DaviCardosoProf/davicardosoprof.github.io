"use strict";
(() => {
  // Mantém os links compartilhados quando Interesses fazia parte do currículo.
  function redirectInterests() {
    if (location.hash !== "#interesses") return false;
    location.replace("/interesses/" + location.search);
    return true;
  }
  if (redirectInterests()) return;
  window.addEventListener("hashchange", redirectInterests);

  const chapters = [...document.querySelectorAll(".cv-index a")];
  const parts = chapters.map((link) => document.querySelector(link.hash));
  const bar = document.querySelector(".cv-index");
  let active = null;
  const menu = document.querySelector(".cv-menu");
  const picker = menu.querySelector(".chapter-toggle");
  const controls = menu.querySelector(".chapter-controls");
  const label = controls.querySelector(".chapter-current");
  const previous = controls.querySelector(".chapter-prev");
  const following = controls.querySelector(".chapter-next");
  const compact = matchMedia("(max-width: 1000px)");
  function markCurrent(current) {
    const i = chapters.indexOf(current);
    label.textContent = current.textContent.trim();
    picker.setAttribute("aria-label", "Seções do currículo, seção atual " + label.textContent);
    for (const [button, target, fallback, title] of [
      [previous, chapters[i - 1], "#inicio", "Identificação"],
      [following, chapters[i + 1], "#contato", "Contato"],
    ]) {
      button.href = target?.hash || fallback;
      button.setAttribute("aria-label", "Ir para " + (target?.textContent.trim() || title));
    }
  }
  function openIndex(open) {
    picker.setAttribute("aria-expanded", String(open));
    menu.classList.toggle("is-open", open);
    if (open) {
      positionMenu();
      bar.scrollTop = Math.max(0, active.offsetTop - bar.clientHeight / 2);
    }
  }
  picker.addEventListener("click", () => openIndex(!menu.classList.contains("is-open")));
  picker.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      openIndex(true);
      active.focus({ preventScroll: true });
    }
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && menu.classList.contains("is-open")) {
      openIndex(false);
      picker.focus({ preventScroll: true });
    }
  });
  document.addEventListener("click", (e) => {
    if (menu.classList.contains("is-open") && !picker.contains(e.target)) {
      const selected = e.target.closest("#chapters a");
      openIndex(false);
      if (selected) picker.focus({ preventScroll: true });
    }
  });
  document.addEventListener("focusin", (e) => {
    if (menu.classList.contains("is-open") && !menu.contains(e.target)) openIndex(false);
  });
  compact.addEventListener("change", () => openIndex(false));
  window.addEventListener("hashchange", () => openIndex(false));
  window.addEventListener("pagehide", () => openIndex(false));
  menu.classList.add("enhanced");
  function positionMenu() {
    const { top, bottom } = controls.getBoundingClientRect();
    const below = innerHeight - bottom;
    const above = top > below && below < bar.scrollHeight;
    menu.classList.toggle("opens-up", above);
    bar.style.setProperty("--menu-space", Math.max(0, (above ? top : below) - 8) + "px");
  }
  function measure() {
    document.body.style.setProperty("--menu-h", menu.offsetHeight + "px");
  }
  measure();
  if ("ResizeObserver" in window) new ResizeObserver(measure).observe(menu);
  else window.addEventListener("resize", measure);
  function follow() {
    if (menu.classList.contains("is-open")) positionMenu();
    const limit = Math.max(Math.min(innerHeight * 0.25, 200), menu.offsetHeight + 24);
    const visible = parts.filter((part) => part.getBoundingClientRect().top <= limit).at(-1);
    const current =
      scrollY + innerHeight >= document.documentElement.scrollHeight - 2
        ? chapters.at(-1)
        : chapters[parts.indexOf(visible)] || chapters[0];
    if (active === current) return;
    active?.removeAttribute("aria-current");
    current.setAttribute("aria-current", "location");
    active = current;
    markCurrent(current);
  }
  window.addEventListener("scroll", follow, { passive: true });
  window.addEventListener("resize", follow);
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
    search.focus({ preventScroll: true });
  });
  function turn(step) {
    const focused = document.activeElement;
    page += step;
    render();
    if (focused === prev && prev.disabled) next.focus({ preventScroll: true });
    if (focused === next && next.disabled) prev.focus({ preventScroll: true });
  }
  prev.addEventListener("click", () => turn(-1));
  next.addEventListener("click", () => turn(1));
  form.hidden = status.hidden = false;
  render();
  follow();
  document.fonts.ready.then(() => {
    measure();
    follow();
  });
})();
