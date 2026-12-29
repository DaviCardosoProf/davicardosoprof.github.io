"use strict";
(() => {
  const reset = document.querySelector(".catalog-status .reset");
  const grid = document.querySelector("#grade");
  const input = document.querySelector('.catalog-list input[type="search"]');
  const filters = [...document.querySelectorAll("[data-filter]")];
  const empty = document.querySelector(".catalog-list .empty");
  const strip = document.querySelector(".page-strip");
  const controls = strip.querySelector(".page-controls");
  const status = strip.querySelector("[role=status]");
  const numbers = controls.querySelector(".numbers");
  const [prev, next] = controls.querySelectorAll("[data-step]");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const perPage = 4;
  const normalize = (text) =>
    text
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();
  const projects = [...grid.querySelectorAll(".card")].map((card) => ({
    card,
    type: card.dataset.type,
    text: normalize(
      [
        card.querySelector(".kind").textContent,
        card.querySelector(".tile-title").textContent,
        card.querySelector("p").textContent,
        card.dataset.key,
      ].join(" "),
    ),
  }));
  let page = 1,
    active = "",
    pages = 1;
  // Os mesmos botões permanecem no DOM para preservar o foco a cada troca.
  for (let n = 1; n <= Math.ceil(projects.length / perPage); n++) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = n;
    button.setAttribute("aria-label", "Página " + n);
    button.setAttribute("aria-controls", "grade");
    button.addEventListener("click", () => turn(n));
    numbers.append(button);
  }
  function show(direction = 0) {
    const words = normalize(input.value).split(/\s+/);
    const matching = projects.filter(({ text }) => words.every((w) => text.includes(w)));
    const filtered = matching.filter(({ type }) => !active || type === active);
    pages = Math.max(1, Math.ceil(filtered.length / perPage));
    page = Math.min(pages, Math.max(1, page));
    const start = (page - 1) * perPage;
    const batch = filtered.slice(start, start + perPage);
    for (const button of filters) {
      const type = button.dataset.filter;
      button.setAttribute("aria-pressed", String(type === active));
      const count = matching.filter((p) => p.type === type).length;
      button.querySelector("b").textContent = count;
      button.setAttribute(
        "aria-label",
        button.querySelector("span").textContent + ", " + count + (count === 1 ? " projeto" : " projetos"),
      );
    }
    reset.hidden = !(active || input.value) || !batch.length;
    for (const project of projects) {
      const i = batch.indexOf(project);
      const card = project.card;
      card.hidden = i < 0;
      if (i >= 0 && !motion.matches && card.animate) {
        card
          .getAnimations()
          .filter((a) => a.id === "reveal")
          .forEach((a) => a.cancel());
        card.animate(
          [
            { opacity: 0, translate: direction * 2 + "% 12px", scale: "0.95" },
            { opacity: 1, translate: "0 0", scale: "1" },
          ],
          {
            id: "reveal",
            duration: 330,
            delay: i * 38,
            easing: "cubic-bezier(.17,.73,.26,1)",
            fill: "backwards",
          },
        );
      }
    }
    grid.hidden = !batch.length;
    empty.hidden = !!batch.length;
    strip.hidden = false;
    controls.hidden = pages < 2;
    prev.disabled = page === 1;
    next.disabled = page === pages;
    [...numbers.children].forEach((button, i) => {
      button.hidden = i >= pages;
      if (i + 1 === page) button.setAttribute("aria-current", "page");
      else button.removeAttribute("aria-current");
    });
    const count = filtered.length;
    status.textContent =
      pages > 1
        ? (batch.length === 1 ? String(start + 1) : start + 1 + "–" + (start + batch.length)) +
          " de " +
          count +
          " projetos"
        : count === 1
          ? "1 projeto"
          : count + " projetos";
  }
  function persist(push) {
    const url = new URL(location.href);
    for (const [key, value] of [
      ["tema", active],
      ["busca", input.value.trim()],
      ["pagina", page > 1 ? page : ""],
    ]) {
      if (value) url.searchParams.set(key, value);
      else url.searchParams.delete(key);
    }
    url.hash = "";
    if (url.href !== location.href) history[push ? "pushState" : "replaceState"](null, "", url);
  }
  function restore() {
    const q = new URLSearchParams(location.search);
    active = filters.find((b) => b.dataset.filter === q.get("tema"))?.dataset.filter || "";
    const legacy = { algebra: "álgebra", logica: "lógica" };
    const topic = q.get("tema");
    input.value = [Object.hasOwn(legacy, topic) ? legacy[topic] : "", q.get("busca")]
      .filter(Boolean)
      .join(" ");
    page = Math.trunc(Number(q.get("pagina"))) || 1;
    show();
  }
  function change(topic, push = false) {
    active = topic;
    page = 1;
    show();
    persist(push);
  }
  function turn(target) {
    if (target < 1 || target > pages || target === page) return;
    const delta = Math.sign(target - page);
    const clicked = document.activeElement;
    page = target;
    show(delta);
    persist(true);
    if (clicked?.matches("[data-step]:disabled")) {
      numbers.children[page - 1].focus({ preventScroll: true });
    }
  }

  // A rolagem vertical e o zoom continuam sob o controle do navegador.
  let startTouch = null;
  grid.addEventListener(
    "touchstart",
    (event) => {
      startTouch = event.touches.length === 1 ? event.touches[0] : null;
    },
    { passive: true },
  );
  grid.addEventListener("touchcancel", () => {
    startTouch = null;
  });
  grid.addEventListener(
    "touchend",
    (event) => {
      if (!startTouch) return;
      const { clientX, clientY } = event.changedTouches[0];
      const dx = clientX - startTouch.clientX;
      const dy = clientY - startTouch.clientY;
      startTouch = null;
      if (Math.abs(dx) > 55 && Math.abs(dx) > 2 * Math.abs(dy)) {
        if (event.cancelable) event.preventDefault();
        turn(page - Math.sign(dx));
      }
    },
    { passive: false },
  );
  prev.addEventListener("click", () => turn(page - 1));
  next.addEventListener("click", () => turn(page + 1));
  controls.addEventListener("keydown", (event) => {
    if (event.ctrlKey || event.altKey || event.metaKey) return;
    const target = { ArrowLeft: page - 1, ArrowRight: page + 1, Home: 1, End: pages }[event.key];
    if (typeof target !== "number") return;
    event.preventDefault();
    turn(target);
    numbers.children[page - 1].focus({ preventScroll: true });
  });
  filters.forEach((b) =>
    b.addEventListener("click", () => change(active === b.dataset.filter ? "" : b.dataset.filter, true)),
  );
  input.addEventListener("input", () => change(active));
  function clear() {
    input.value = "";
    change("", true);
    input.focus({ preventScroll: true });
  }
  reset.addEventListener("click", clear);
  empty.querySelector("button").addEventListener("click", clear);
  document.querySelector(".catalog-list .filters").hidden = false;
  // Sem suporte ao diálogo, o link leva ao registro público no currículo.
  for (const card of grid.querySelectorAll("[data-info]")) {
    const info = document.getElementById(card.dataset.info);
    if (!info?.showModal) continue;
    card.setAttribute("aria-haspopup", "dialog");
    card.setAttribute("aria-controls", info.id);
    card.addEventListener("click", (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      info.showModal();
    });
    info.addEventListener("click", (event) => {
      if (event.target !== info) return;
      const box = info.getBoundingClientRect();
      if (
        event.clientX < box.left ||
        event.clientX > box.right ||
        event.clientY < box.top ||
        event.clientY > box.bottom
      )
        info.close();
    });
  }
  window.addEventListener("popstate", restore);
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) restore();
  });
  restore();
})();
