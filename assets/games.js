(() => {
  const chess = document.body.classList.contains("chess"),
    trial = document.querySelector(".trial"),
    canvas = trial.querySelector("canvas"),
    ctx = canvas.getContext("2d");
  if (!ctx) return;
  const [step, reset] = trial.querySelectorAll("button"),
    caption = trial.querySelector("figcaption");
  let index = 0;
  function render() {
    const n = chess ? 4 : 3,
      s = 480 / n,
      x = 165,
      y = 30;
    ctx.clearRect(0, 0, 810, 540);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    const ids = [8, 1, 14, 7].slice(0, index + 1);
    for (let i = 0; i < n * n; i++) {
      const a = i % n,
        b = Math.floor(i / n),
        u = x + s * a,
        v = y + s * b;
      ctx.fillStyle = chess ? ((a + b) % 2 ? "#07523e" : "#fff1d5") : "#092454";
      ctx.fillRect(u + 2, v + 2, s - 4, s - 4);
      if (chess) {
        const dark = (a + b) % 2;
        if (ids.includes(i)) {
          ctx.font = "88px Georgia,serif";
          ctx.fillStyle = dark ? "#fff5da" : "#05251c";
          ctx.fillText("♛", u + s / 2, v + s / 2);
        } else if (
          ids.some(
            (p) =>
              p % 4 === a ||
              Math.floor(p / 4) === b ||
              Math.abs(a - (p % 4)) === Math.abs(b - Math.floor(p / 4)),
          )
        ) {
          ctx.fillStyle = dark ? "#e1cd86" : "#95764d";
          ctx.beginPath();
          ctx.arc(u + s / 2, v + s / 2, 8, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = "#ffde94";
        ctx.font = "bold 27px Outfit,sans-serif";
        if (!a) ctx.fillText(4 - b, x - 23, v + s / 2);
        if (!b) ctx.fillText("abcd"[a], u + s / 2, 525);
      } else {
        ctx.fillStyle = "#bedcff";
        ctx.font = "bold 28px Outfit,sans-serif";
        ctx.fillText(i + 1, u + ((i === 3 || i === 7) && (index === 1 || index === 3) ? s - 24 : 24), v + 26);
        const mark = "O XXO  X "[i];
        if (mark !== " ") {
          ctx.font = "bold 105px Outfit,sans-serif";
          ctx.fillStyle = mark === "X" ? "#3ef6ff" : "#ffae53";
          ctx.fillText(mark, u + s / 2, v + s / 2 + 6);
        }
        if (index && a === 0) {
          ctx.fillStyle = "#4feaff";
          ctx.font = "bold 45px Outfit,sans-serif";
          ctx.fillText(index === 2 ? "ABC"[b] : "›", x - 30, v + s / 2);
          ctx.fillText(index === 2 ? "CBA"[b] : "›", x + 510, v + s / 2);
          if (index === 3) {
            ctx.fillRect(u + s * b + 45, 12, 70, 7);
            ctx.fillRect(u + s * b + 45, 519, 70, 7);
          }
        }
      }
    }
    if (!chess && (index === 1 || index === 3)) {
      ctx.strokeStyle = "#f8ffff";
      ctx.lineWidth = 8;
      ctx.shadowColor = "#37dfff";
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.moveTo(590, 135);
      ctx.lineTo(645, 190);
      ctx.moveTo(165, 190);
      ctx.lineTo(380, 405);
      ctx.stroke();
      ctx.shadowBlur = 0;
    }
    caption.textContent = chess
      ? [
          "a2 · Os pontos marcam as casas ameaçadas.",
          "a2, b4 · Qual casa sobrou na coluna c?",
          "a2, b4, c1 · Falta só uma dama.",
          "a2, b4, c1, d3 · Quatro damas em segurança.",
        ][index]
      : [
          "Plano · Nenhum vencedor.",
          "Cilindro · X vence em 3 → 4 → 8.",
          "Fita de Möbius · O caminho é 3 → 4 → 2.",
          "Toro · X vence em 3 → 4 → 8.",
        ][index];
    step.disabled = chess && index === 3;
  }
  step.onclick = () => {
    index = (index + 1) % 4;
    render();
  };
  reset.onclick = () => {
    index = 0;
    render();
  };
  trial.querySelector("figure").hidden = false;
  trial.querySelector(".actions").hidden = false;
  render();
  document.fonts.ready.then(render);
})();
