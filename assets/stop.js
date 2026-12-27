"use strict";
const area = select("#round");
let watch,
  started,
  elapsed = 0,
  running = false,
  dual,
  negatives,
  round = 0;
function setup() {
  clearInterval(watch);
  running = false;
  area.innerHTML =
    '<h2>Prepare a rodada</h2><p>Separem lápis e papel. A primeira equipe que resolver as quatro expressões grita STOP!</p><div class="options"><label>Variáveis<select id="mode"><option value="1">Apenas x</option><option value="2">x e y</option></select></label><label>Valores<select id="range"><option value="1">De 1 a 10</option><option value="-1">De −9 a 9</option></select></label></div><button class="btn primary" id="draw">Sortear e começar</button>';
  select("#draw").onclick = () => {
    dual = select("#mode").value === "2";
    negatives = select("#range").value === "-1";
    round = 0;
    drawRound();
  };
}
function number() {
  return negatives ? Math.floor(Math.random() * 19) - 9 : Math.floor(Math.random() * 10) + 1;
}
function clock() {
  const seconds = Math.floor((elapsed + (running ? performance.now() - started : 0)) / 1000);
  select(".clock").textContent =
    String(Math.floor(seconds / 60)).padStart(2, "0") + ":" + String(seconds % 60).padStart(2, "0");
}
function start() {
  running = true;
  started = performance.now();
  watch = setInterval(clock, 250);
  clock();
  select("#stop").textContent = "STOP!";
  select("#stop").onclick = stop;
}
function stop() {
  if (!running) return;
  elapsed += performance.now() - started;
  running = false;
  clearInterval(watch);
  clock();
  select("#stop").textContent = "Continuar";
  select("#stop").onclick = start;
}
function drawRound() {
  round++;
  elapsed = 0;
  const x = number(),
    y = number();
  const pool = dual
    ? [
        ["x + y", x + y],
        ["x − y", x - y],
        ["xy", x * y],
        ["2x + y", 2 * x + y],
        ["x − 2y", x - 2 * y],
        ["x² + y", x * x + y],
        ["y − x", y - x],
        ["3y + x", 3 * y + x],
      ]
    : [
        ["x + 3", x + 3],
        ["2x", 2 * x],
        ["x − 5", x - 5],
        ["x²", x * x],
        ["3x + 1", 3 * x + 1],
        ["2x − 4", 2 * x - 4],
        ["10 − x", 10 - x],
        ["x + x + 1", 2 * x + 1],
      ];
  const tasks = Array.from({ length: 4 }, () => pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
  area.innerHTML =
    "<p>Rodada " +
    round +
    ' &nbsp; · &nbsp; <span class="clock" role="timer">00:00</span></p><h2>x = ' +
    x +
    (dual ? " &nbsp; y = " + y : "") +
    '</h2><div class="tasks">' +
    tasks.map(([k]) => "<div>" + k + "</div>").join("") +
    '</div><div class="actions"><button id="stop" class="btn primary">STOP!</button><button id="reveal" class="btn secondary">Ver gabarito</button></div>';
  start();
  select("#stop").focus();
  select("#reveal").onclick = () => {
    stop();
    all(".tasks div").forEach((el, i) => (el.innerHTML += " = <b>" + tasks[i][1] + "</b>"));
    select("#round .actions").innerHTML =
      '<button id="more" class="btn primary">Nova rodada</button><button id="change" class="btn secondary">Configurar</button>';
    select("#more").onclick = drawRound;
    select("#change").onclick = setup;
    select("#more").focus();
  };
}
modal.addEventListener("close", stop);
