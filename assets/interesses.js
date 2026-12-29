"use strict";

(() => {
  const bar = document.querySelector(".topics-bar");
  const list = document.getElementById("topics");
  const controls = bar.querySelector(".topic-controls");
  const picker = controls.querySelector("button");
  const [prev, next] = controls.querySelectorAll("a");
  const links = Array.from(list.querySelectorAll("a"));
  const sections = links.map((link) => document.querySelector(link.hash));
  const compact = matchMedia("(max-width: 900px)");
  let active;

  function show(open) {
    picker.setAttribute("aria-expanded", String(open));
    list.hidden = compact.matches && !open;
    if (open) {
      if (controls.getBoundingClientRect().bottom + list.offsetHeight > innerHeight) {
        bar.scrollIntoView({ block: "start", behavior: "instant" });
      }
      list.scrollTop = Math.max(0, active.offsetTop - list.clientHeight / 2);
    }
  }
  function follow() {
    const limit = Math.max(bar.offsetHeight + 32, Math.min(260, innerHeight * 0.28));
    let i = sections.findLastIndex((section) => section.getBoundingClientRect().top <= limit);
    if (scrollY + innerHeight >= document.documentElement.scrollHeight - 2) i = links.length - 1;
    i = Math.max(i, 0);
    const current = links[i];
    if (current === active) return;
    active?.removeAttribute("aria-current");
    current.setAttribute("aria-current", "location");
    active = current;
    picker.querySelector("span").textContent = current.textContent.trim();
    picker.setAttribute("aria-label", "Seções de interesses, seção atual " + current.textContent.trim());
    for (const [a, link, hash, title] of [
      [prev, links[i - 1], "#inicio", "Início"],
      [next, links[i + 1], "#contato", "Contato"],
    ]) {
      a.href = link?.hash || hash;
      a.setAttribute("aria-label", "Ir para " + (link?.textContent.trim() || title));
    }
  }
  function layout() {
    show(false);
    controls.hidden = !compact.matches;
    follow();
  }
  bar.classList.add("enhanced");
  layout();
  compact.addEventListener("change", layout);
  picker.addEventListener("click", () => show(list.hidden));
  picker.addEventListener("keydown", (event) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      show(true);
      active.focus({ preventScroll: true });
    }
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && compact.matches && !list.hidden) {
      show(false);
      picker.focus({ preventScroll: true });
    }
  });
  document.addEventListener("click", (e) => {
    if (!compact.matches || list.hidden || picker.contains(e.target)) return;
    if (list.contains(e.target)) picker.focus({ preventScroll: true });
    show(false);
  });
  document.addEventListener("focusin", (e) => {
    if (!bar.contains(e.target) && compact.matches && !list.hidden) show(false);
  });
  window.addEventListener("scroll", follow, { passive: true });
  window.addEventListener("resize", follow);
  window.addEventListener("hashchange", () => show(false));
  window.addEventListener("pagehide", () => show(false));

  // Quatro unidades de altura e oito de base. Uma unidade equivale a 32 px no SVG.
  const input = document.getElementById("move-c");
  function move() {
    const x = Number(input.value);
    document.getElementById("vertex").setAttribute("transform", "translate(" + x + " 0)");
    document.getElementById("height-label").setAttribute("x", x > 224 ? "-16" : "16");
    document.getElementById("triangle-face").setAttribute("d", "M96 160L" + x + " 32L352 160Z");
    input.setAttribute(
      "aria-valuetext",
      "Posição horizontal de C em relação a A, " +
        ((x - 96) / 32).toLocaleString("pt-BR") +
        ". Área de 16 unidades quadradas.",
    );
  }
  input.hidden = false;
  input.labels[0].hidden = false;
  input.addEventListener("input", move);
  move();

  // O exemplo estático também define o estado inicial e a opção de restauração.
  const matrix = document.getElementById("matrix");
  const rows = document.querySelectorAll(".binary span");
  const pattern = Array.from(rows, (el) => el.textContent.replaceAll(" ", "")).join("");
  document.querySelector(".binary").setAttribute("aria-hidden", "true");
  const cells = [];
  function paint(binary) {
    cells.forEach((b, i) => b.setAttribute("aria-pressed", String(binary[i] === "1")));
    rows.forEach(
      (el, i) =>
        (el.textContent = binary
          .slice(i * 5, i * 5 + 5)
          .split("")
          .join(" ")),
    );
  }
  for (let i = 0; i < 25; i++) {
    const b = document.createElement("button");
    b.type = "button";
    b.setAttribute("aria-label", "Linha " + (Math.floor(i / 5) + 1) + ", coluna " + ((i % 5) + 1));
    b.tabIndex = i === 0 ? 0 : -1;
    b.addEventListener("click", () => {
      b.setAttribute("aria-pressed", String(b.getAttribute("aria-pressed") !== "true"));
      paint(cells.map((cell) => (cell.getAttribute("aria-pressed") === "true" ? "1" : "0")).join(""));
    });
    b.addEventListener("focus", () => cells.forEach((cell) => (cell.tabIndex = cell === b ? 0 : -1)));
    b.addEventListener("keydown", (e) => {
      const j = {
        ArrowUp: i - 5,
        ArrowDown: i + 5,
        ArrowLeft: i % 5 === 0 ? i : i - 1,
        ArrowRight: i % 5 === 4 ? i : i + 1,
      }[e.key];
      if (j === undefined) return;
      e.preventDefault();
      cells[j]?.focus();
    });
    cells.push(b);
    matrix.append(b);
  }
  paint(pattern);
  document.querySelector(".led-actions").hidden = false;
  document.getElementById("led-help").textContent =
    "Toque nos LEDs para desenhar. Use as setas e a barra de espaço no teclado. Cada ponto aceso vale 1 e cada ponto apagado vale 0.";
  document.getElementById("led-clear").addEventListener("click", () => paint("0".repeat(25)));
  document.getElementById("led-restore").addEventListener("click", () => paint(pattern));
  document.fonts.ready.then(() => {
    const target = sections.find((section) => "#" + section.id === location.hash);
    if (target) target.scrollIntoView({ behavior: "instant", block: "start" });
    follow();
  });
})();
