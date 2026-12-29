import { openGuide } from "./guia.js?v=10";

const info = JSON.parse(document.querySelector("#roteiro").textContent);
const launch = document.querySelector("main .actions a.primary");
const trigger = document.querySelector("#como-usar, #como-jogar");
const isGuide = () => ["#como-usar", "#como-jogar"].includes(location.hash);
function show(event) {
  if (event?.metaKey || event?.ctrlKey || event?.shiftKey || event?.altKey) return;
  event?.preventDefault();
  if (document.querySelector("dialog.dc-guide")) return;
  const navigation = event?.currentTarget?.closest("nav");
  openGuide(
    info,
    "/assets/guias/",
    () => {
      if (isGuide())
        history.replaceState(null, "", location.pathname + location.search);
      if (!event || navigation || document.activeElement === document.body)
        trigger.focus({ preventScroll: true });
    },
    {
      label: launch.textContent.replace("↗", "").trim() + " ↗",
      run: () => launch.click(),
    },
  );
}
document
  .querySelectorAll('[href="#como-usar"], [href="#como-jogar"]')
  .forEach((link) => link.addEventListener("click", show));
if (isGuide()) show();
window.addEventListener("hashchange", () => {
  if (isGuide()) show();
});

// O pulsar do Jogo da Vida completa um ciclo a cada três gerações.
const board = document.querySelector("#pulsar");
if (board) {
  const ctx = board.getContext("2d");
  const size = 17;
  const range = Array.from({ length: size }, (_, i) => i);
  let cells = range.map((i) =>
    range.map((j) => {
      const a = Math.abs(i - 8),
        b = Math.abs(j - 8);
      return (
        ((a === 1 || a === 6) && b >= 2 && b <= 4) || ((b === 1 || b === 6) && a >= 2 && a <= 4)
      );
    }),
  );
  function draw() {
    ctx.clearRect(0, 0, 680, 680);
    cells.forEach((row, i) =>
      row.forEach((alive, j) => {
        ctx.fillStyle = alive ? "#63ffb0" : "#0f402f99";
        ctx.shadowBlur = alive ? 17 : 0;
        ctx.shadowColor = "#20f699";
        ctx.beginPath();
        ctx.roundRect(40 * i + 3, 40 * j + 3, 34, 34, 6);
        ctx.fill();
      }),
    );
  }
  function advance() {
    cells = cells.map((row, i) =>
      row.map((alive, j) => {
        let neighbors = 0;
        for (let x = i - 1; x <= i + 1; x++)
          for (let y = j - 1; y <= j + 1; y++)
            if ((x !== i || y !== j) && cells[x]?.[y]) neighbors++;
        return neighbors === 3 || (alive && neighbors === 2);
      }),
    );
    draw();
  }
  draw();
  const reduced = matchMedia("(prefers-reduced-motion:reduce)");
  for (const delay of [1000, 2000, 3000]) {
    setTimeout(() => {
      if (!reduced.matches && !document.hidden && !document.querySelector("dialog[open]"))
        advance();
    }, delay);
  }
}
