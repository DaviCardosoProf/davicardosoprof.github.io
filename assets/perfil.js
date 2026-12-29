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
  const picker = menu.querySelector(".chapter-toggle");
  const controls = menu.querySelector(".chapter-controls");
  const label = controls.querySelector(".chapter-current");
  const previous = controls.querySelector(".chapter-prev");
  const following = controls.querySelector(".chapter-next");
  const compact = matchMedia("(max-width: 1000px)");
  const mainProfile = document.querySelector('#nav a[href="/sobre/"]');
  const mainInterests = document.querySelector('#nav a[href="/sobre/#interesses"]');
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
    const interests = current.hash === "#interesses";
    (interests ? mainProfile : mainInterests).removeAttribute("aria-current");
    (interests ? mainInterests : mainProfile).setAttribute("aria-current", interests ? "location" : "page");
  }
  function openIndex(open) {
    picker.setAttribute("aria-expanded", String(open));
    menu.classList.toggle("is-open", open);
    if (open) {
      if (innerHeight - controls.getBoundingClientRect().bottom < bar.offsetHeight) {
        menu.scrollIntoView({ block: "start", behavior: "instant" });
      }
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
    const limit = Math.max(innerHeight * 0.28, menu.offsetHeight + 24);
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
    markCurrent(current);
  }
  window.addEventListener("scroll", follow, { passive: true });
  window.addEventListener("resize", follow);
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
  document.fonts.ready.then(() => {
    measure();
    const part = parts.find((section) => "#" + section.id === location.hash);
    if (part) part.scrollIntoView({ block: "start", behavior: "instant" });
    follow();
  });
})();
