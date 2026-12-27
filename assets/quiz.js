"use strict";
// A primeira opção de cada item é a correta. As opções são embaralhadas por pergunta.
const classic = [
  [
    "Você ultrapassa quem está em segundo lugar em uma corrida. Em que posição fica?",
    ["Segundo", "Primeiro", "Terceiro", "Último"],
    "Você assume a posição de quem ultrapassou. Ainda há uma pessoa na frente.",
  ],
  [
    "Em um ano comum, quantos meses têm pelo menos 28 dias?",
    ["12", "1", "6", "11"],
    "Todos os meses chegam ao dia 28. A pergunta diz “pelo menos”.",
  ],
  [
    "Três gatos levam três minutos para pegar três ratos. No mesmo ritmo, quanto tempo seis gatos levam para pegar seis ratos?",
    ["3 minutos", "1 minuto", "6 minutos", "9 minutos"],
    "Se cada gato pega um rato em três minutos, seis gatos podem fazer isso ao mesmo tempo.",
  ],
  [
    "Qual destes animais é um mamífero?",
    ["Baleia", "Tubarão", "Sardinha", "Polvo"],
    "A baleia respira por pulmões e amamenta seus filhotes.",
  ],
  [
    "Um trem elétrico segue para o norte. O vento sopra para o sul. Para onde vai a fumaça do motor?",
    ["Não há fumaça", "Para o norte", "Para o sul", "Para o leste"],
    "O motor elétrico não queima combustível para mover o trem.",
  ],
  [
    "Que peça do xadrez pode saltar sobre outras peças ao fazer seu movimento em L?",
    ["Cavalo", "Bispo", "Torre", "Dama"],
    "O cavalo se desloca duas casas em uma direção e uma na perpendicular.",
  ],
  [
    "Um livro aberto mostra as páginas 38 e 39. Qual será a soma das páginas visíveis depois de virar uma folha para a frente?",
    ["81", "79", "80", "83"],
    "As páginas seguintes são 40 e 41. A soma é 81.",
  ],
  [
    "Qual destes planetas completa uma volta ao redor do Sol em menos tempo?",
    ["Mercúrio", "Terra", "Marte", "Júpiter"],
    "Mercúrio completa sua órbita em cerca de 88 dias terrestres.",
  ],
  [
    "Há oito velas acesas. Duas são apagadas. Quantas velas continuam sobre a mesa logo depois?",
    ["8", "2", "6", "10"],
    "Apagar uma vela não a retira da mesa.",
  ],
  [
    "Qual é a única destas palavras que se lê da mesma forma de trás para a frente?",
    ["Arara", "Pássaro", "Pena", "Tucano"],
    "Ignorando maiúsculas, a sequência A-R-A-R-A é igual nos dois sentidos.",
  ],
  [
    "A aula começa às 9h45 e dura 50 minutos. Quando termina?",
    ["10h35", "10h25", "10h45", "11h05"],
    "Faltam 15 minutos para as 10h. Restam mais 35 minutos de aula.",
  ],
  [
    "Que instrumento mede a pressão atmosférica?",
    ["Barômetro", "Termômetro", "Cronômetro", "Higrômetro"],
    "O barômetro mede a pressão do ar. O higrômetro mede a umidade.",
  ],
];
const math = [
  [
    "Um preço de R$ 100 aumenta 20% e depois diminui 20%. Qual é o valor final?",
    ["R$ 96", "R$ 100", "R$ 104", "R$ 80"],
    "Depois do aumento, o preço é R$ 120. O desconto de 20% sobre R$ 120 é R$ 24.",
  ],
  [
    "Que número somado ao seu dobro resulta em 27?",
    ["9", "13", "18", "6"],
    "O número e seu dobro formam três partes iguais. Cada parte vale 27 ÷ 3 = 9.",
  ],
  [
    "Em um dado comum de seis faces igualmente prováveis, qual a chance de sair um número primo?",
    ["1/2", "1/3", "2/3", "1/6"],
    "As faces 2, 3 e 5 são favoráveis. A chance é 3 em 6.",
  ],
  [
    "Qual é o próximo quadrado perfeito depois de 81?",
    ["100", "82", "90", "99"],
    "81 é 9². O quadrado do próximo inteiro positivo é 10² = 100.",
  ],
  [
    "Uma fita de 2 metros foi cortada em oito partes iguais. Quanto mede cada uma?",
    ["25 cm", "16 cm", "40 cm", "20 cm"],
    "Dois metros equivalem a 200 cm. Dividindo por 8, obtemos 25 cm.",
  ],
  [
    "O lado de um quadrado dobra. O que acontece com a área?",
    ["Quadruplica", "Dobra", "Triplica", "Fica igual"],
    "Cada dimensão dobra. A nova área é 2 × 2 = 4 vezes a original.",
  ],
  [
    "Qual é o resultado de 6 + 3 × 4?",
    ["18", "36", "24", "15"],
    "Primeiro fazemos 3 × 4 = 12. Depois somamos 6.",
  ],
  [
    "Quatro pessoas se cumprimentam uma vez por dupla. Quantos apertos de mão acontecem?",
    ["6", "4", "8", "12"],
    "A primeira pessoa cumprimenta três, a segunda mais duas e a terceira mais uma.",
  ],
  [
    "Quantas diagonais tem um pentágono convexo?",
    ["5", "2", "10", "7"],
    "De cada vértice saem duas diagonais. Contando 5 × 2, cada uma foi contada duas vezes.",
  ],
  [
    "Qual destas frações é maior?",
    ["3/4", "2/3", "5/8", "7/10"],
    "Três quartos correspondem a 75%. Já 2/3 vale cerca de 66,7%, 5/8 vale 62,5% e 7/10 vale 70%.",
  ],
  [
    "Um cubo tem quantas arestas?",
    ["12", "6", "8", "16"],
    "São quatro em cada base e quatro ligando as bases.",
  ],
  [
    "Quanto vale 2x − y quando x = −3 e y = 4?",
    ["−10", "−2", "2", "10"],
    "Substituindo os valores, temos 2 × (−3) − 4 = −6 − 4 = −10.",
  ],
];
const quiz = document.body.classList.contains("math") ? math : classic;
const area = select("#round");
let scores, deck, turn, rounds;
function mix(values) {
  const arr = [...values];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
function setup() {
  area.innerHTML =
    '<h2>Partida rápida</h2><p>Uma pergunta por equipe a cada rodada. Cada acerto vale um ponto.</p><div class="options"><label>Equipes<select id="teams"><option>2</option><option>3</option><option>4</option><option>5</option></select></label><label>Rodadas<select id="rounds"></select></label></div><button class="btn primary" id="begin">Começar partida</button>';
  const teams = select("#teams");
  teams.onchange = () => {
    const cap = Math.floor(quiz.length / Number(teams.value));
    select("#rounds").innerHTML = Array.from(
      { length: cap },
      (_, i) => "<option " + (i === Math.min(2, cap) - 1 ? "selected" : "") + ">" + (i + 1) + "</option>",
    ).join("");
  };
  teams.onchange();
  select("#begin").onclick = () => {
    scores = Array(Number(teams.value)).fill(0);
    rounds = Number(select("#rounds").value);
    turn = 0;
    deck = mix(quiz);
    ask();
  };
}
function scoreboard() {
  return (
    '<div class="scorebar">' +
    scores
      .map(
        (s, i) =>
          '<span class="' +
          (turn < rounds * scores.length && i === turn % scores.length ? "active" : "") +
          '">Equipe ' +
          (i + 1) +
          " · " +
          s +
          "</span>",
      )
      .join("") +
    "</div>"
  );
}
function ask() {
  const current = turn % scores.length;
  const [q, options, why] = deck[turn];
  area.innerHTML =
    scoreboard() +
    "<p>Rodada " +
    (Math.floor(turn / scores.length) + 1) +
    " de " +
    rounds +
    " · Equipe " +
    (current + 1) +
    "</p><h2>" +
    q +
    '</h2><div class="choices">' +
    mix(options)
      .map((o, i) => '<button data-value="' + options.indexOf(o) + '">' + "ABCD"[i] + ". " + o + "</button>")
      .join("") +
    '</div><div id="feedback"></div>';
  area.insertAdjacentHTML("beforeend", '<button type="button" id="restart">Recomeçar partida</button>');
  select("#restart").onclick = () => {
    if (confirm("Recomeçar e zerar o placar desta partida?")) setup();
  };
  const answers = all(".choices button");
  answers.forEach(
    (b) =>
      (b.onclick = () => {
        if (b.disabled) return;
        const correct = b.dataset.value === "0";
        if (correct) scores[current]++;
        answers.forEach((opt) => {
          opt.disabled = true;
          if (opt.dataset.value === "0") opt.classList.add("right");
        });
        if (!correct) b.classList.add("wrong");
        select(".scorebar").outerHTML = scoreboard();
        const isLast = turn + 1 === rounds * scores.length;
        select("#feedback").innerHTML =
          "<p><b>" +
          (correct ? "Acertou!" : "Resposta correta — " + options[0] + ".") +
          "</b> " +
          why +
          '</p><button id="advance" class="btn primary">' +
          (isLast ? "Ver placar" : "Próxima pergunta") +
          "</button>";
        const advance = select("#advance");
        advance.onclick = () => {
          turn++;
          isLast ? finish() : ask();
        };
        advance.focus();
      }),
  );
  modal.scrollTop = 0;
  answers[0].focus({ preventScroll: true });
}
function finish() {
  const high = Math.max(...scores);
  const winners = scores.flatMap((s, i) => (s === high ? [i + 1] : []));
  const result =
    winners.length === 1
      ? "Vitória da equipe " + winners[0] + "!"
      : winners.length === scores.length
        ? "Empate geral!"
        : "Empate entre as equipes " + new Intl.ListFormat("pt-BR").format(winners.map(String)) + "!";
  area.innerHTML =
    "<h2>" +
    result +
    "</h2><p>Placar final</p>" +
    scoreboard() +
    '<button id="again" class="btn primary">Nova partida</button>';
  select("#again").onclick = setup;
  select("#again").focus();
}
