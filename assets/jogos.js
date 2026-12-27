(() => {
  const demo = document.querySelector(".try");
  if (!demo) return;
  const el = (s) => demo.querySelector(s);
  const feedback = el("[role=status]");
  if (document.body.classList.contains("stop")) {
    let x = 5,
      y = 2;
    function render(reveal) {
      el(".x").textContent = "x = " + x;
      el(".y").textContent = "y = " + y;
      el("#sum").textContent = reveal ? x + " + " + y + " = " + (x + y) : "x + y";
      el("#difference").textContent = reveal
        ? x + " − " + y + " = " + String(x - y).replace("-", "−")
        : "x − y";
      el("#show").textContent = reveal ? "Ocultar contas" : "Conferir";
      el("#show").setAttribute("aria-expanded", String(reveal));
      feedback.textContent = reveal
        ? x > y
          ? "A soma é 7 e a diferença é 3. Agora troque os valores."
          : "A soma continua 7. A diferença passou de 3 para −3."
        : "Quanto valem a soma e a diferença?";
      if (!reveal && x === 2) feedback.textContent = "Os valores trocaram de lugar. E os resultados?";
    }
    el("#swap").onclick = () => {
      [x, y] = [y, x];
      render(el("#show").getAttribute("aria-expanded") === "true");
    };
    el("#show").onclick = () => render(el("#show").getAttribute("aria-expanded") !== "true");
    return;
  }
  let n = 0;
  const grid = el(".cells");
  const prev = el("#prev"),
    next = el("#next");
  function render() {
    const vertical = n === 1;
    el("#generation").textContent = "Geração " + n;
    grid.classList.toggle("vertical", vertical);
    grid.classList.toggle("first", n === 0);
    grid.setAttribute(
      "aria-label",
      vertical
        ? "Três células vivas na vertical."
        : "Três células vivas na horizontal." +
            (n === 0 ? " O quadrado marcado está acima da célula central." : ""),
    );
    prev.disabled = n === 0;
    next.lastElementChild.textContent = n === 2 ? "Recomeçar" : "Avançar";
    feedback.textContent = [
      "A casa marcada vai ganhar vida?",
      "Sim. Ela tinha três vizinhas vivas, contando as diagonais.",
      "A linha voltou à posição inicial. O ciclo leva duas gerações.",
    ][n];
  }
  prev.onclick = () => {
    n = Math.max(0, n - 1);
    render();
  };
  next.onclick = () => {
    n = (n + 1) % 3;
    render();
  };
  render();
})();
