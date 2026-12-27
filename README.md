# Davi Cardoso · Matemática e Robótica

[Portfólio](https://davicardosoprof.github.io/) · [Projetos](https://davicardosoprof.github.io/projetos/) · [Materiais para impressão](https://davicardosoprof.github.io/materiais/)

Crio jogos e simulações para explorar problemas de matemática em sala de aula. O GitHub Pages reúne as apresentações, as orientações de aula e as folhas para impressão. Cada botão de acesso abre o aplicativo completo na Vercel em uma nova aba.

| Projeto | O que fazer em aula |
| --- | --- |
| [Show do Burrão](https://davicardosoprof.github.io/show-do-burrao/) | Organizar uma partida rápida com duas a cinco equipes e debater as explicações. |
| [Edição Matemática](https://davicardosoprof.github.io/show-do-burrao/matematica/) | Comparar estratégias de cálculo e de raciocínio lógico. |
| [Stop Algébrico](https://davicardosoprof.github.io/stop-algebrico/) | Sortear valores, cronometrar a resolução e revelar o gabarito. |
| [Jogo da Vida](https://davicardosoprof.github.io/jogo-da-vida/) | Experimentar padrões e testar previsões na grade de Conway. |

## Duas experiências para abrir a aula

| [Stop Algébrico](https://davicardosoprof.github.io/stop-algebrico/) | [Jogo da Vida](https://davicardosoprof.github.io/jogo-da-vida/) |
| --- | --- |
| [![Rodada do Stop com seis expressões](assets/img/stop-play.png)](https://davicardosoprof.github.io/stop-algebrico/) | [![Pulsar com 48 células vivas](assets/img/vida-home.png)](https://davicardosoprof.github.io/jogo-da-vida/) |
| Troque os valores de x e y. O que acontece com a soma e a diferença? | Observe três células por duas gerações. A população revela o formato? |

Cada apresentação oferece uma experiência curta, orientações para o professor e uma atividade para imprimir com a resolução recolhida.

## Executar localmente

O site usa HTML, CSS e JavaScript. Com Python 3 instalado, execute na raiz do repositório

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Abra [localhost na porta 8000](http://127.0.0.1:8000/). Os caminhos partem da raiz do domínio. O GitHub Pages publica a raiz da branch `main`.

## Manutenção

Cada página tem seu próprio `index.html`. O menu, a busca e a impressão usam `assets/site.js`. Os exemplos interativos do Stop e do Jogo da Vida ficam em `assets/jogos.js` e `assets/jogos.css`. Os links de produção ficam nos elementos HTML com a classe `launch` das páginas de apresentação. O portfólio não depende de credenciais de banco de dados.

As fontes Outfit e Montserrat são distribuídas com suas licenças na pasta `assets/fonts`.

