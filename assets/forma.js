// Nós no toro. A projeção ortográfica usa a fronteira visível de uma sequência de esferas.
(() => {
  const model = document.querySelector(".model");
  const canvas = model.querySelector("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const panel = model.querySelector(".spin");
  const title = panel.querySelector("b");
  const info = model.querySelector("#explainer");
  const [previous, explain, next, spin] = panel.querySelectorAll("button");
  const shapes = [
    ["Nó de trevo", 2, 3, 0.477],
    ["Nó de cinco pontas", 2, 5, 0.395],
    ["Nó toroidal (3, 4)", 3, 4, 0.37],
  ];
  let index = 0,
    yaw = 0,
    pitch = 0,
    dragging = null,
    frame = 0,
    timer;
  const { sin, cos, PI, sqrt, min, max } = Math;
  // Reuse the depth buffer while dragging. Render the detailed surface once the pointer rests.
  let depth, pixels;
  function render(moving = false) {
    const [label, p, q, tube] = shapes[index];
    const w = moving
      ? 372
      : min(1120, Math.round(max(440, model.clientWidth * min(2, devicePixelRatio * 1.5))));
    const h = Math.round(w * 0.76);
    if (!pixels || canvas.width !== w) {
      canvas.width = w;
      canvas.height = h;
      depth = new Float32Array(w * h);
      pixels = ctx.createImageData(w, h);
    }
    pixels.data.fill(0);
    depth.fill(-2 * w);
    const count = moving ? 256 : 960;
    const line = [];
    const ca = cos(yaw),
      sa = sin(yaw),
      cb = cos(pitch),
      sb = sin(pitch);
    let x0 = 4,
      y0 = 4,
      x1 = -4,
      y1 = -4;
    for (let i = 0; i < count; i++) {
      const u = (2 * PI * i) / count,
        v = p * u - PI / 2,
        r = 1.86 + 1.04 * cos(q * u);
      const a = r * cos(v),
        b = r * sin(v),
        c = 1.04 * sin(q * u);
      const x = a * ca + c * sa,
        d = c * ca - a * sa,
        y = b * cb - d * sb,
        z = b * sb + d * cb;
      line.push([x, y, z]);
      x0 = min(x0, x);
      x1 = max(x1, x);
      y0 = min(y0, y);
      y1 = max(y1, y);
    }
    const scale = min(w / (x1 - x0 + 2 * tube + 0.5), h / (y1 - y0 + 2 * tube + 0.34), h / 5.42);
    const R = scale * tube,
      rs = R * R,
      midX = w * 0.5 - (x0 + x1) * scale * 0.5,
      midY = h * 0.5 - (y0 + y1) * scale * 0.5;
    // The frontmost point at each pixel sets visibility even at self-crossings.
    for (const [x, y, z] of line) {
      const cx = x * scale + midX,
        cy = y * scale + midY,
        cz = z * scale;
      for (let v = Math.ceil(cy - R); v <= cy + R; v++) {
        const e = rs - (cy - v) ** 2,
          b = sqrt(e);
        for (let u = Math.ceil(cx - b); u <= cx + b; u++) {
          const k = v * w + u;
          if (depth[k] > cz + R) continue;
          const f = cz + sqrt(e - (cx - u) ** 2);
          if (f > depth[k]) depth[k] = f;
        }
      }
    }
    const rgba = pixels.data;
    for (let k = w + 1; k < depth.length - w - 1; k++) {
      if (depth[k] < -w) continue;
      const dx = depth[k - 1] - depth[k + 1],
        dy = depth[k - w] - depth[k + w];
      const norm = 1 / sqrt(dx * dx + dy * dy + 4);
      const nx = dx * norm,
        ny = dy * norm,
        nz = norm * 2;
      const light = max(0, -nx * 0.42 - ny * 0.79 + nz * 0.44);
      const shine = max(0, -nx * 0.27 - ny * 0.49 + nz * 0.829);
      const edge = (1 - nz) ** 3;
      const rim = max(0, nx * 0.8 + ny * 0.25 + 0.13) ** 3;
      const strip = max(0, 1 - Math.abs(ny + 0.62 + nx * 0.19) * 10) ** 2;
      const fill = 0.79 + 0.18 * min(1, depth[k] / scale);
      const gloss = (shine ** 32 * 0.74 + strip * 0.26 + edge * 0.48 + rim * 0.53) * fill;
      const o = 4 * k;
      rgba[o] = 5 + fill * light * 30 + gloss * 200;
      rgba[o + 1] = 14 + fill * (109 * light ** 1.65 + 24 * nz) + gloss * 202;
      rgba[o + 2] = 101 + fill * (118 * light + 65 * nz) + gloss * 175;
      rgba[o + 3] = 255;
    }
    ctx.putImageData(pixels, 0, 0);
    canvas.setAttribute(
      "aria-label",
      label +
        ". Curva fechada que dá " +
        p +
        " voltas ao redor do eixo e " +
        q +
        " voltas em torno do tubo de um toro.",
    );
  }
  function request() {
    if (!frame)
      frame = requestAnimationFrame(() => {
        frame = 0;
        render(true);
      });
    clearTimeout(timer);
    timer = setTimeout(() => render(), 160);
  }
  function change(delta) {
    index = (index + delta + shapes.length) % shapes.length;
    title.textContent = shapes[index][0];
    const [, p, q] = shapes[index];
    info.textContent =
      "Imagine um fio enrolado numa boia. Ele dá " +
      p +
      " voltas ao redor do furo central e " +
      q +
      " em torno do tubo antes de se fechar. Gire a figura. Os cruzamentos parecem mudar?";
    pitch = -0.1;
    yaw = 0.12;
    render();
  }
  function describe(show) {
    info.hidden = !show;
    explain.setAttribute("aria-expanded", String(show));
  }
  explain.onclick = () => describe(info.hidden);
  model.addEventListener("keydown", (event) => {
    if (event.key === "Escape") describe(false);
  });
  previous.onclick = () => change(-1);
  next.onclick = () => change(1);
  spin.onclick = () => {
    yaw += PI / 6;
    render();
  };
  canvas.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0) return;
    dragging = [e.clientX, e.clientY];
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove = (e) => {
    if (!dragging || !canvas.hasPointerCapture(e.pointerId)) return;
    const speed = PI / canvas.clientWidth;
    yaw += (e.clientX - dragging[0]) * speed;
    pitch += (e.clientY - dragging[1]) * speed;
    dragging = [e.clientX, e.clientY];
    request();
  };
  canvas.onlostpointercapture = () => {
    dragging = null;
  };
  canvas.onkeydown = (e) => {
    if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home"].includes(e.key)) return;
    e.preventDefault();
    if (e.key === "Home") return change(0);
    const delta = PI / 12;
    if (e.key === "ArrowRight") yaw += delta;
    if (e.key === "ArrowLeft") yaw -= delta;
    if (e.key === "ArrowDown") pitch += delta;
    if (e.key === "ArrowUp") pitch -= delta;
    request();
  };
  change(0);
  model.querySelector(".knot").hidden = true;
  canvas.hidden = panel.hidden = false;
})();
