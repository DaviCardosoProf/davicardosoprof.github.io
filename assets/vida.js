"use strict";
const canvas = select("#board"),
  ctx = canvas.getContext("2d");
const cols = 51,
  rows = 39,
  count = cols * rows;
const cell = (x, y) => ((y + rows) % rows) * cols + ((x + cols) % cols);
let board = new Uint8Array(count),
  initial,
  history = [],
  generation = 0,
  timer = null;
let cursor = null,
  brush = null,
  last = null;
const speed = select(".controls input");
function draw() {
  const unit = 20;
  canvas.width = unit * cols;
  canvas.height = unit * rows;
  ctx.fillStyle = "#01120f";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  let population = 0;
  for (let y = 0; y < rows; y++)
    for (let x = 0; x < cols; x++) {
      const alive = board[cell(x, y)];
      if (alive) population++;
      ctx.fillStyle = alive ? ["#62ffad", "#36ff99", "#a1ffc6", "#32ea91"][(x * y + x + y) % 4] : "#042720";
      if (!alive) {
        ctx.fillRect(x * unit, y * unit, unit, unit);
        ctx.fillStyle = "#01120f";
      }
      ctx.fillRect(x * unit + 1, y * unit + 1, unit - 1, unit - 1);
    }
  ctx.shadowBlur = 21;
  ctx.shadowColor = "#3eff94";
  ctx.fillStyle = "#75ffab80";
  for (let i = 0; i < count; i++)
    if (board[i]) ctx.fillRect((i % cols) * unit + 1, Math.floor(i / cols) * unit + 1, unit - 2, unit - 2);
  if (cursor) {
    ctx.shadowBlur = 0;
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 3;
    ctx.strokeRect(cursor.x * unit, cursor.y * unit, unit, unit);
  }
  select("#generation").textContent = "Geração " + generation;
  select("#generation").title = population + " células vivas";
  select("#prev").disabled = !history.length;
}
function step() {
  history.push(board);
  if (history.length > 200) history.shift();
  const next = new Uint8Array(count);
  for (let y = 0; y < rows; y++)
    for (let x = 0; x < cols; x++) {
      let n = 0;
      for (let dy = -1; dy <= 1; dy++)
        for (let dx = -1; dx <= 1; dx++) if (dx || dy) n += board[cell(x + dx, y + dy)];
      const i = cell(x, y);
      next[i] = Number(n === 3 || (n === 2 && board[i]));
    }
  board = next;
  generation++;
  draw();
  if (!board.some(Boolean)) run(false);
}
function run(enabled) {
  clearInterval(timer);
  timer = enabled ? setInterval(step, 1000 / Number(speed.value)) : null;
  document.body.classList.toggle("running", enabled);
  const label = enabled ? "Pausar simulação" : generation ? "Retomar simulação" : "Iniciar simulação";
  select("#start span").textContent = label;
  select("#play").setAttribute("aria-label", label);
  select("#play").title = label;
}
function preset(n) {
  board = new Uint8Array(count);
  const set = (x, y) => (board[cell(25 + x, 19 + y)] = 1);
  if (n === -1)
    for (let y = -18; y <= 18; y++) for (let x = -18; x <= 18; x++) if (constellation(x, y)) set(x, y);
  if (n === 0)
    [
      [0, -1],
      [1, 0],
      [-1, 1],
      [0, 1],
      [1, 1],
    ].forEach(([x, y]) => set(x, y));
  if (n === 1)
    for (const x of [-4, -3, -2, 2, 3, 4])
      for (const y of [-6, -1, 1, 6]) {
        set(x, y);
        set(y, x);
      }
  if (n === 2) {
    set(-1, 0);
    set(0, 0);
    set(1, 0);
  }
  all("[data-preset]").forEach((b) =>
    b.setAttribute("aria-pressed", String(n === Number(b.dataset.preset) && n !== 3)),
  );
  initial = board.slice();
  reset();
}
function reset() {
  board = initial.slice();
  history = [];
  generation = 0;
  run(false);
  draw();
}
select("#play").onclick = select("#start").onclick = () => run(!timer);
select("#next").onclick = () => {
  step();
  run(false);
};
select("#prev").onclick = () => {
  if (history.length) {
    board = history.pop();
    generation--;
    run(false);
    draw();
  }
};
select("#reset").onclick = reset;
speed.oninput = () => {
  if (timer) run(true);
};
all("[data-preset]").forEach(
  (b) =>
    (b.onclick = () => {
      preset(Number(b.dataset.preset));
      if (innerWidth < 720) canvas.scrollIntoView({ block: "center" });
    }),
);
function point(e) {
  const box = canvas.getBoundingClientRect();
  const x = Math.floor(((e.clientX - box.left) * cols) / box.width),
    y = Math.floor(((e.clientY - box.top) * rows) / box.height);
  return x < 0 || y < 0 || x >= cols || y >= rows ? null : cell(x, y);
}
function edit(i, value) {
  if (i === null) return;
  board[i] = value;
  initial = board.slice();
  generation = 0;
  history = [];
  run(false);
  all("[data-preset]").forEach((b) => b.setAttribute("aria-pressed", "false"));
  draw();
}
canvas.onpointerdown = (e) => {
  const i = point(e);
  if (i === null) return;
  canvas.setPointerCapture(e.pointerId);
  cursor = null;
  brush = 1 - board[i];
  last = i;
  edit(i, brush);
};
canvas.onpointermove = (e) => {
  const i = point(e);
  if (brush !== null && i !== last) {
    last = i;
    edit(i, brush);
  }
};
canvas.onpointerup =
  canvas.onpointercancel =
  canvas.onlostpointercapture =
    () => {
      brush = null;
    };
canvas.onfocus = () => {
  cursor = { x: 25, y: 19 };
  draw();
};
canvas.onblur = () => {
  cursor = null;
  draw();
};
canvas.onkeydown = (e) => {
  const d = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key];
  if (!d && e.key !== " ") return;
  e.preventDefault();
  cursor ??= { x: 25, y: 19 };
  if (d) {
    cursor.x = (cursor.x + cols + d[0]) % cols;
    cursor.y = (cursor.y + rows + d[1]) % rows;
    draw();
  } else {
    const i = cell(cursor.x, cursor.y);
    edit(i, 1 - board[i]);
  }
};
document.addEventListener("visibilitychange", () => {
  if (document.hidden) run(false);
});
preset(-1);
