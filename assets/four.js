(() => {
  const root = document.querySelector(".trial"),
    c = root.querySelector("canvas").getContext("2d");
  if (!c) return;
  const [step, reset] = root.querySelectorAll("button"),
    caption = root.querySelector("figcaption");
  let turn = 0;
  function render() {
    c.clearRect(0, 0, 810, 540);
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.lineCap = "round";
    function text(s, x, y, col, size = 38) {
      c.fillStyle = col;
      c.font = "bold " + size + "px Outfit, sans-serif";
      c.fillText(s, x, y);
    }
    function rect(x, y, w, h, col, r = 15) {
      c.fillStyle = col;
      c.beginPath();
      c.roundRect(x, y, w, h, r);
      c.fill();
    }
    function dot(x, y, r, col) {
      c.fillStyle = col;
      c.beginPath();
      c.arc(x, y, r, 0, Math.PI * 2);
      c.fill();
    }
    function line(x, y, a, b, col) {
      c.strokeStyle = col;
      c.lineWidth = 5;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(a, b);
      c.stroke();
    }
    if (document.body.classList.contains("chaos")) {
      const points = [
          [405, 40],
          [135, 496],
          [675, 496],
        ],
        colors = ["#0cf1d6", "#ff5aff", "#ffc13f"];
      let x = 405,
        y = 320;
      points.forEach(([a, b], i) => dot(a, b, 10, colors[i]));
      let seed = 387;
      const n = [15, 150, 1500, 15000][turn];
      for (let k = 0; k < n; k++) {
        seed = (seed * 16807) % 2147483647;
        const i = Math.floor((seed * 3) / 2147483647);
        x = (x + points[i][0]) / 2;
        y = (y + points[i][1]) / 2;
        dot(x, y, [7, 5, 3, 2][turn], colors[i]);
      }
      caption.textContent =
        n.toLocaleString("pt-BR") +
        " pontos · " +
        [
          "Cada sorteio marca um ponto médio.",
          "Já dá para ver uma região vazia?",
          "Os triângulos menores repetem a figura.",
          "O centro continua vazio.",
        ][turn];
      step.disabled = turn === 3;
    } else if (document.body.classList.contains("lights")) {
      for (let n = 0; n < 9; n++) {
        const x = 164 + (n % 3) * 164,
          y = 29 + Math.floor(n / 3) * 164;
        rect(x, y, 153, 153, "#275193");
        rect(x + 4, y + 4, 145, 145, turn % 2 === 0 && [1, 3, 4, 5, 7].includes(n) ? "#ffdb0c" : "#081e44");
      }
      text("＋", 405, 270, turn % 2 ? "#72dfff" : "#04102d", 81);
      caption.textContent = [
        "Cinco luzes acesas. Toque no centro.",
        "Tudo apagado. E se repetir o toque?",
        "Duas inversões restauram a cruz.",
      ][turn];
    } else if (document.body.classList.contains("knights")) {
      const path = [6, 5, 0, 7, 2, 3, 8, 1, 6],
        names = ["a3", "b3", "c3", "a2", "b2", "c2", "a1", "b1", "c1"];
      const xy = (i) => [245 + (i % 3) * 160, 110 + Math.floor(i / 3) * 160];
      for (let i = 0; i < 9; i++) {
        const [x, y] = xy(i);
        rect(x - 78, y - 78, 156, 156, i % 2 ? "#ffdaa1" : "#783815", 6);
        text(names[i], x - 48, y - 54, i % 2 ? "#442410" : "#fff4cf", 28);
      }
      for (let k = 0; k < turn; k++) line(...xy(path[k]), ...xy(path[k + 1]), "#07979d");
      dot(...xy(path[turn]), 51, "#20110b");
      text("♞", ...xy(path[turn]), "#ffdd88", 75);
      caption.textContent =
        turn === 8
          ? "Oito saltos e volta a a1. O centro ficou isolado."
          : turn
            ? "Salto " + turn + " · " + names[path[turn - 1]] + " → " + names[path[turn]]
            : "Comece em a1 e salte para c2.";
      step.disabled = turn === 8;
    } else {
      const passenger = [-1, 0, 2, 1][turn],
        people = ["Lobo", "Cabra", "Repolho"];
      rect(0, 0, 810, 540, "#97e2e7", 0);
      for (let i = 0; i < 8; i++)
        line(300 + 60 * (i % 2), 45 + 65 * i, 432 + 60 * (i % 2), 45 + 65 * i, "#dbffff");
      for (let i = 0; i < 2; i++) rect(i ? 555 : -60, -50, 315, 655, "#acd972", 95);
      people.forEach((a, i) => {
        const x = passenger === i ? 679 : 131,
          y = 145 + i * 116;
        rect(x - 107, y - 40, 214, 80, "#fff4d8", 29);
        text(a, x, y, "#16422f", 37);
      });
      const x = turn ? 552 : 258;
      rect(x - 125, 452, 250, 65, "#954721", 35);
      text("Barqueira", x, 483, "white", 33);
      text(
        ["Teste", "Perigo", "Perigo", "Seguro"][turn],
        405,
        40,
        turn === 1 || turn === 2 ? "#86250c" : "#03492e",
        39,
      );
      caption.textContent = [
        "Quem pode fazer a primeira viagem?",
        "Foi o lobo. A cabra ficou com o repolho.",
        "Foi o repolho. O lobo ficou com a cabra.",
        "Foi a cabra. Lobo e repolho estão seguros.",
      ][turn];
    }
  }
  step.onclick = () => {
    turn++;
    if (
      (document.body.classList.contains("lights") && turn > 2) ||
      (document.body.classList.contains("river") && turn > 3)
    )
      turn = 1;
    render();
  };
  reset.onclick = () => {
    turn = 0;
    render();
  };
  root.querySelector("figure").hidden = false;
  root.querySelector(".actions").hidden = false;
  render();
  document.fonts.ready.then(render);
})();
