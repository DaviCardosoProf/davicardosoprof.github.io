(() => {
  const root = document.querySelector(".trial"),
    c = root.querySelector("canvas").getContext("2d");
  if (!c) return;
  const [step, reset] = root.querySelectorAll("button"),
    caption = root.querySelector("figcaption");
  let turn = 0;

  const tau = Math.PI * 2;
  const shapes = [
    {
      name: "Cavalo",
      d: "M27 92Q23 92 25 89L29 85L29 81L33 79L33 76Q39 74 35 66C30 51 55 43 49 30Q47 38 39 37L32 38L27 45Q21 51 15 43Q11 40 16 35L25 23Q26 16 34 14L33 5L40 10Q47 6 56 12Q68 12 72 21Q80 25 79 33Q88 40 82 47Q88 54 79 60Q80 67 72 71Q69 73 72 76L74 79L77 81L77 85L81 89Q83 92 80 92Z",
    },
    {
      name: "Pi",
      d: "M7 38Q13 16 29 16H83Q92 16 95 10Q92 31 79 31H70L62 65Q61 82 81 64Q77 88 58 89Q43 87 47 68L56 31H41Q31 87 17 89Q4 90 9 77Q22 67 30 31Q17 29 7 38Z",
    },
    {
      name: "Borboleta",
      d: "M50 45C35 11 5 1 9 24C9 46 14 50 36 51C15 54 14 83 28 88C44 93 49 69 50 60C52 71 58 94 73 88C88 81 84 53 64 51C85 50 91 45 91 24C95 1 65 11 50 45Z",
    },
    {
      name: "Foguete",
      d: "M29 51Q22 47 9 54Q18 33 39 30Q59 7 93 6Q94 36 71 61Q68 82 47 91Q54 78 50 71L42 76L38 72L18 93L23 81L7 89L26 64L23 60Z",
    },
  ];
  // Amostrar por comprimento evita que a velocidade da caneta distorça o desenho.
  function sample(input, n = 384) {
    const pts = [...input, input[0]];
    if (input.length < 2) throw Error("Trace uma linha maior.");
    let dist = [0];
    for (let i = 1; i < pts.length; i++)
      dist.push(dist[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
    const len = dist.at(-1);
    if (!(len > 0.001)) throw Error("Trace uma linha maior.");
    let j = 1;
    return Array.from({ length: n }, (_, i) => {
      const s = (len * i) / n;
      while (dist[j] <= s && j < dist.length - 1) j++;
      const f = (s - dist[j - 1]) / (dist[j] - dist[j - 1]);
      return {
        x: pts[j - 1].x + (pts[j].x - pts[j - 1].x) * f,
        y: pts[j - 1].y + (pts[j].y - pts[j - 1].y) * f,
      };
    });
  }
  function normalize(p) {
    if (p.length < 3) throw Error("Não encontrei um contorno.");
    const x = p.map((a) => a.x),
      y = p.map((a) => a.y),
      w = Math.max(...x) - Math.min(...x),
      h = Math.max(...y) - Math.min(...y);
    const left = Math.min(...x),
      top = Math.min(...y);
    const scale = 84 / Math.max(w, h);
    if (!Number.isFinite(scale)) throw Error("Desenhe um traço maior.");
    return p.map((a) => ({
      x: 50 + (a.x - left - w / 2) * scale,
      y: 50 + (a.y - top - h / 2) * scale,
    }));
  }
  function fourier(p) {
    const n = p.length,
      terms = Array.from({ length: n }, (_, i) => {
        const k = i > n / 2 ? i - n : i;
        let x = 0,
          y = 0;
        for (let j = 0; j < n; j++) {
          const angle = (tau * k * j) / n,
            c = Math.cos(angle),
            s = Math.sin(angle);
          x += p[j].x * c + p[j].y * s;
          y += p[j].y * c - p[j].x * s;
        }
        return { x: x / n, y: y / n, k, r: Math.hypot(x, y) / n };
      });
    return [terms[0], ...terms.slice(1).sort((a, b) => b.r - a.r)];
  }
  function point(terms, cnt, t, draw) {
    let { x, y } = terms[0];
    for (let i = 1; i <= cnt && i < terms.length; i++) {
      const v = terms[i],
        a = tau * v.k * t,
        c = Math.cos(a),
        s = Math.sin(a);
      const nx = x + c * v.x - s * v.y,
        ny = y + c * v.y + s * v.x;
      draw?.(x, y, v.r, nx, ny);
      x = nx;
      y = ny;
    }
    return { x, y };
  }
  function trace(terms, n) {
    return Array.from({ length: 721 }, (_, i) => point(terms, n, i / 720));
  }
  // Percorre a borda das regiões preenchidas, escolhendo o contorno externo mais longo.


  const empty = { n: 0, tiles: [], gaps: [] };
  function random(seed) {
    let x = seed >>> 0;
    return () => {
      x = (Math.imul(x, 1664525) + 1013904223) >>> 0;
      return x / 4294967296;
    };
  }
  const delta = [
    [0, -1],
    [0, 1],
    [-1, 0],
    [1, 0],
  ];
  const total = (n) => n * (n + 1);
  const radius = (n) => n / Math.SQRT2;
  function pair({ x, y }, vertical) {
    return vertical
      ? [
          { x, y, d: 2 },
          { x: x + 1, y, d: 3 },
        ]
      : [
          { x, y, d: 0 },
          { x, y: y + 1, d: 1 },
        ];
  }
  // As coordenadas do canto superior esquerdo de cada dominó são relativas ao centro do diamante.
  function remove(field) {
    const { n, tiles } = field,
      w = 2 * n + 2,
      at = (x, y) => (y + n + 1) * w + x + n + 1;
    const map = new Uint8Array(w * w);
    for (const t of tiles) map[at(t.x, t.y)] = 1 + t.d;
    return {
      n,
      gaps: [],
      tiles: tiles.filter(({ x, y, d }) => map[at(x + delta[d][0], y + delta[d][1])] !== (d ^ 1) + 1),
    };
  }
  function slide(field) {
    const n = field.n + 1,
      w = 2 * n,
      at = (x, y) => (y + n) * w + x + n,
      map = new Uint8Array(w * w);
    const tiles = field.tiles.map((t) => {
      const x = t.x + delta[t.d][0],
        y = t.y + delta[t.d][1],
        i = at(x, y);
      map[i] = map[i + (t.d < 2 ? 1 : w)] = 1;
      return { x, y, d: t.d };
    });
    const gaps = [];
    for (let y = -n; y < n; y++) {
      const r = n + 1 + Math.min(y, -1 - y);
      for (let x = -r; x < r; x++) {
        const i = at(x, y);
        if (map[i]) continue;
        map[i] = map[i + 1] = map[i + w] = map[i + w + 1] = 1;
        gaps.push({ x, y });
      }
    }
    return { n, tiles, gaps };
  }
  function fill(f, rand) {
    const tiles = f.tiles.slice();
    for (const pt of f.gaps) tiles.push(...pair(pt, rand() < 0.5));
    return { n: f.n, tiles, gaps: [] };
  }
  function put(f, index, vertical) {
    if (!f.gaps[index]) return f;
    return {
      ...f,
      tiles: [...f.tiles, ...pair(f.gaps[index], vertical)],
      gaps: f.gaps.filter((_, i) => i !== index),
    };
  }
  function build(n, seed) {
    if (!Number.isInteger(n) || n < 0 || n > 128) throw RangeError("Ordem inválida");
    const rand = random(seed);
    let f = empty;
    for (let k = 1; k <= n; k++) f = fill(slide(remove(f)), rand);
    return f;
  }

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
    const mode = document.body.className;
    if (mode === "cocoa") {
      const w = 106;
      for (let j = 0; j < 5; j++) {
        text("ABCDE"[j], 195 + w * j, 36, "#592413");
        if (j < 4) text(String(4 - j), 100, 145 + w * j, "#592413");
        for (let k = 0; k < 4; k++) {
          const x = 144 + j * w,
            y = 92 + k * w,
            poison = j === 0 && k === 3;
          const eaten = (turn > 0 && j > 0 && k < 3) || (turn > 1 && j === 4 && k === 3);
          rect(x, y, 101, 101, eaten ? "#f4dfad" : poison ? "#781450" : "#65260e");
          if (eaten) continue;
          rect(x + 7, y + 6, 87, 80, poison ? "#ae156f" : "#9b421d");
          line(x + 15, y + 12, x + 82, y + 12, poison ? "#ffc0d8" : "#ffbf7b");
          if (poison) text("×", x + 50, y + 49, "#c6ff8e", 80);
        }
      }
      caption.textContent = [
        "A1 é o veneno. Quantos pedaços uma mordida em B2 retira?",
        "B2 retira 12 pedaços. Como igualar os dois braços?",
        "E1 deixa três pedaços em cada braço, além de A1.",
      ][turn];
    } else if (mode === "neon") {
      const pts = Array.from({ length: 6 }, (_, i) => [
        405 + 218 * Math.sin((i * Math.PI) / 3),
        270 - 218 * Math.cos((i * Math.PI) / 3),
      ]);
      const edges = ["AC", "BD", "CE", "DF", "AB", "AF"];
      if (turn) edges.push(turn === 1 ? "AD" : "AE");
      const xy = (v) => pts["ABCDEF".indexOf(v)];
      edges.forEach(([a, b], i) => {
        c.shadowColor = i % 2 ? "#ff3544" : "#0997ff";
        c.shadowBlur = 15;
        if (i === 6) c.setLineDash([13, 9]);
        line(...xy(a), ...xy(b), i % 2 ? "#ff5569" : "#47caff");
        c.setLineDash([]);
        c.shadowBlur = 0;
      });
      pts.forEach(([x, y], i) => {
        dot(x, y, 34, turn && ("ABCDE"[i] === "A" || i === turn + 2) ? "#59deff" : "#e5f7ff");
        text("ABCDEF"[i], x, y, "#03091a");
      });
      caption.textContent = [
        "A tem duas opções livres. O Azul pode usar as duas sem perder?",
        "A–D não fecha um triângulo azul.",
        "A–E fecha o triângulo A–C–E. O Vermelho vence.",
      ][turn];
    } else if (mode === "orbits") {
      const n = [4, 8, 16, 32, 64][turn],
        curve = document.createElementNS("http://www.w3.org/2000/svg", "path");
      curve.setAttribute("d", shapes[0].d);
      const len = curve.getTotalLength();
      const f = fourier(
        normalize(Array.from({ length: 384 }, (_, i) => curve.getPointAtLength((i * len) / 384))),
      );
      c.save();
      c.translate(135, 0);
      c.scale(5.4, 5.4);
      c.beginPath();
      trace(f, n).forEach((p) => c.lineTo(p.x, p.y));
      c.shadowColor = "#ffbd00";
      c.shadowBlur = 13;
      c.lineWidth = 1.18;
      c.strokeStyle = "#ffcf22";
      c.stroke();
      c.shadowBlur = 0;
      c.strokeStyle = "#fffde7";
      c.lineWidth = 0.4;
      c.stroke();
      c.restore();
      caption.textContent =
        n +
        " círculos. " +
        [
          "O que a curva lembra?",
          "Procure o focinho.",
          "A base está mais definida.",
          "Repare nas curvas da crina.",
          "A orelha e a base aparecem com mais nitidez.",
        ][turn];
    } else if (mode === "arctic") {
      const n = turn + 1,
        u = 470 / (n * 2);
      const field = build(n, 18);
      for (const { x, y, d } of field.tiles) {
        const a = 405 + x * u,
          b = 270 + y * u;
        rect(
          a + 2,
          b + 2,
          u * (d < 2 ? 2 : 1) - 4,
          u * (d < 2 ? 1 : 2) - 4,
          ["#155aff", "#ffcb05", "#00b86b", "#ff243c"][d],
          6,
        );
        text(
          ["↑", "↓", "←", "→"][d],
          a + u * (d < 2 ? 1 : 0.5),
          b + u * (d < 2 ? 0.5 : 1),
          d === 1 ? "#031141" : "white",
          Math.min(52, u * 0.65),
        );
      }
      caption.textContent =
        "Ordem " + n + " · " + n + " × " + (n + 1) + " = " + field.tiles.length + " dominós.";
    }
  }
  step.onclick = () => {
    let max = { cocoa: 2, neon: 2, orbits: 4, arctic: 5 }[document.body.className];
    turn = (turn + 1) % (max + 1);
    render();
    step.disabled = turn === max;
  };

  reset.onclick = () => {
    step.disabled = false;
    turn = 0;
    render();
  };
  root.querySelector("figure").hidden = false;
  root.querySelector(".actions").hidden = false;
  render();
  document.fonts.ready.then(render);
})();
