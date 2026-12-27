(() => {
  const trial = document.querySelector(".trial");
  const canvas = trial.querySelector("canvas"),
    c = canvas.getContext("2d");
  const info = trial.querySelector("figcaption"),
    [next, reset] = trial.querySelectorAll("button");
  const fractal = document.body.classList.contains("fractal"),
    last = fractal ? 5 : 12,
    label = next.textContent;
  const gradient = c.createLinearGradient(0, 0, 250, 540);
  gradient.addColorStop(0, "#f2a1fe");
  gradient.addColorStop(0.6, "#a392ff");
  gradient.addColorStop(1, "#6aeeff");
  function triangle(x, y, s, n) {
    const h = (s * Math.sqrt(3)) / 2;
    if (n === 0) {
      c.moveTo(x, y);
      c.lineTo(x + s, y);
      c.lineTo(x + s / 2, y - h);
      c.closePath();
      return;
    }
    triangle(x, y, s / 2, n - 1);
    triangle(x + s / 2, y, s / 2, n - 1);
    triangle(x + s / 4, y - h / 2, s / 2, n - 1);
  }
  function drawShape(n) {
    c.fillStyle = gradient;
    c.beginPath();
    triangle(135, 504, 540, n);
    c.fill();
    const area = (0.75 ** n).toLocaleString("pt-BR", { style: "percent", maximumFractionDigits: 2 });
    info.textContent =
      "Etapa " + n + " · " + 3 ** n + (n === 0 ? " triângulo" : " triângulos") + " · " + area + " da área";
  }
  function drawAnt(n) {
    let x = 4,
      y = 3,
      d = 0;
    const black = new Set();
    for (let k = 0; k < n; k++) {
      const index = x + 9 * y,
        turn = black.has(index) ? -1 : 1;
      d = (d + 4 + turn) % 4;
      if (turn === 1) black.add(index);
      else black.delete(index);
      x += [0, 1, 0, -1][d];
      y += [-1, 0, 1, 0][d];
    }
    c.save();
    c.translate(81, 18);
    for (let i = 0; i < 63; i++) {
      c.fillStyle = black.has(i) ? "#18171f" : "white";
      c.strokeStyle = "#dcdae2";
      c.lineWidth = 2;
      c.beginPath();
      c.roundRect((i % 9) * 72 + 1, Math.floor(i / 9) * 72 + 1, 70, 70, 4);
      c.fill();
      c.stroke();
    }
    c.translate(x * 72 + 36, y * 72 + 36);
    c.rotate((d * Math.PI) / 2);
    c.beginPath();
    c.moveTo(0, -29);
    c.lineTo(25, 22);
    c.lineTo(0, 12);
    c.lineTo(-25, 22);
    c.closePath();
    c.lineJoin = "round";
    c.strokeStyle = "#fff";
    c.lineWidth = 6;
    c.stroke();
    c.fillStyle = "#db0024";
    c.fill();
    c.restore();
    info.textContent =
      "Passo " +
      n +
      " · Casa " +
      (black.has(x + 9 * y) ? "preta" : "branca") +
      " · Olhando para " +
      ["cima", "a direita", "baixo", "a esquerda"][d];
  }
  function render(n) {
    c.clearRect(0, 0, 810, 540);
    if (fractal) drawShape(n);
    else drawAnt(n);
    next.textContent = n === last ? "Recomeçar" : label;
    next.onclick = () => render((n + 1) % (last + 1));
  }
  reset.onclick = () => render(0);
  render(0);
  trial.querySelector("figure").hidden = false;
  trial.querySelector(".actions").hidden = false;
})();
