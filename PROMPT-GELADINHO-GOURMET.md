# Gelaê — site de Geladinho Gourmet com um produto 3D viajante

Crie uma landing page single-file, com quatro seções, para uma marca fictícia brasileira de **Geladinho Gourmet** chamada **Gelaê**. O nome, logo, preços e textos da marca devem ser fáceis de substituir pelo conteúdo do cliente.

O centro da experiência é um produto 3D em tempo real (Three.js / WebGL). Cada sabor do hero aparece como um geladinho 3D. O sabor escolhido no hero viaja pela página como um único objeto:

- entra na seção fixada “por dentro” e gira 180° a cada etapa;
- atravessa uma explosão dos próprios ingredientes;
- pousa exatamente no card do seu sabor na loja;
- acompanha a inclinação do card e depois entra no kit de 3.

O fundo do hero e da seção “por dentro” sempre usa a cor do sabor ativo. Ao trocar de sabor, a nova cor se espalha como um círculo a partir do produto central. Preserve a sensação de carrossel, o scroll suave, a intro, o flip e toda a coreografia do prompt de referência; troque somente o universo de barra proteica por Geladinho Gourmet.

---

## 1. Assets

Use os cinco PNGs RGBA locais abaixo como assets principais. Eles são recortes de produto, sem fundo, em 1024 × 1536 px. Não adicione background opaco, moldura, copo, colher, canudo, mão ou embalagem extra. O mesmo asset pode ser usado como textura frontal, sprite de card e imagem do voo para o carrinho.

| # | Sabor | Asset | Cor do sabor | Ingredientes para partículas |
|---|---|---|---|---|
| 0 | Chocolate | `assets/geladinhos/geladinho-chocolate.png` | `#9a6248` | chocolate, cacau e raspas |
| 1 | Morango | `assets/geladinhos/geladinho-morango.png` | `#e89aab` | morangos e gotas vermelhas |
| 2 | Maracujá | `assets/geladinhos/geladinho-maracuja.png` | `#f3c95c` | polpa e sementes de maracujá |
| 3 | Ninho com Nutella | `assets/geladinhos/geladinho-ninho-nutella.png` | `#e6d8bd` | creme de leite em pó e chocolate |
| 4 | Coco | `assets/geladinhos/geladinho-coco.png` | `#d7ebe4` | coco ralado e lascas de coco |

Os PNGs já têm transparência real. Se o código precisar de uma sprite sheet única, monte-a em memória no carregamento; não corte ou hospede os assets novamente. Para sprites CSS, use `background-size` e `background-position` calculados a partir do `naturalWidth` e `naturalHeight`, preservando a transparência.

Use Three.js `0.160.0` por import map e `RoomEnvironment` do mesmo pacote para reflexos suaves no plástico. O intro pode ser um vídeo abstrato de gotas congeladas, frutas e camadas cremosas entrando em direção à câmera; se não houver vídeo disponível, use uma sequência de partículas CSS/WebGL sem quebrar a entrada do hero.

---

## 2. Fonts, head e tokens

- `<title>`: `Gelaê: Geladinho Gourmet`.
- Meta description: `Geladinhos Gourmet cremosos, feitos com ingredientes de verdade.`
- Viewport: `width=device-width, initial-scale=1, viewport-fit=cover`.
- Self-host ou carregue Archivo Black, Inter variável e DM Mono, sempre com `font-display: swap`.
- Archivo Black: títulos, números de contorno, nomes dos cards e headline do kit.
- Inter: navegação, botões e wordmark.
- DM Mono: legendas, marcadores, sabores, preços e contador.

Tokens:

```css
:root {
  --ink: #1c1a1f;
  --cream: #f8f2eb;
  --dark: #191a1e;
  --flav: #e89aab;
  --ease: cubic-bezier(.22,.8,.24,1);
}
```

Mantenha as mesmas regras de escala do prompt de referência: hero em um frame lógico de 1440 × 900, seções com unidade baseada em 1440 px, layout específico abaixo de 820 px e suporte a `prefers-reduced-motion`.

---

## 3. Canvas, produto 3D e textura

Há um único `<canvas id="gl">` como primeiro elemento do `<body>`, fixo, ocupando a viewport, `z-index: 2` e `pointer-events: none`. Todos os geladinhos do hero, da seção interna e do card ativo são desenhados nele.

Modele cada geladinho como um pouch vertical fechado com duas superfícies, frente e verso, usando uma `PlaneGeometry(1, GH, 30, 64)`, em que `GH = naturalHeight / naturalWidth`. Empurre os vértices no eixo z para formar um pouch levemente estufado, com laterais mais finas, centro arredondado e selagem visível no topo e na ponta amarrada inferior. A frente usa o PNG do sabor; o verso usa uma textura criada em canvas, mantendo a silhueta transparente.

O verso deve conter, dentro do pouch:

- `GELAÊ` em Archivo Black;
- `<SABOR> · 100 ML` em DM Mono;
- um painel branco arredondado de informações;
- `INGREDIENTES` e a lista do sabor;
- um pequeno código de barras ilustrativo;
- `GELADO, CREMOSO, GOURMET` na parte inferior.

Use textos editáveis e indique claramente que ingredientes, alergênicos, peso e informações nutricionais devem ser substituídos pelos dados reais da loja. Não faça alegações nutricionais ou promessas de saúde.

Para os cinco versos, use:

- Chocolate: `Leite, chocolate, cacau, açúcar e creme de leite.`
- Morango: `Leite, morango, açúcar, creme de leite e leite em pó.`
- Maracujá: `Leite, polpa de maracujá, açúcar e creme de leite.`
- Ninho com Nutella: `Leite em pó, creme de leite, chocolate e avelã.`
- Coco: `Leite, coco ralado, açúcar e creme de leite.`

Materiais: `MeshPhysicalMaterial` separado para frente e verso, `transparent: true`, `alphaTest: 0.5`, `roughness: 0.45`, `clearcoat: 0.5`, `clearcoatRoughness: 0.32`, `envMapIntensity: 0.42`. Use ambient light branca em 0.55, directional key em 1.1, `RoomEnvironment`, renderer com alpha, antialias e espaço de cor sRGB.

Cada produto recebe uma sombra de contato macia em um plano separado, com textura radial, `depthWrite: false` e `renderOrder: -1`. A sombra fica mais estreita quando o geladinho vira de lado.

---

## 4. Hero — carrossel de sabores (`#flavors`)

O hero ocupa `100svh`, tem background `var(--flav)` e overflow escondido. A ordem dos filhos é:

1. camada `.reveal`, com clip/mask circular para a troca de cor;
2. anéis concêntricos suaves;
3. partículas dos ingredientes;
4. área de interação `.arc` com `touch-action: pan-y`;
5. botão de próximo sabor, título, contador e controle Autoplay.

Use o mesmo arco 3D do prompt de referência. O slot central tem 430u de altura; os slots laterais usam, respectivamente, 330u, 312u, 296u e 280u, com deslocamentos aproximados de 245u, 452u, 660u e 860u, profundidade progressiva, inclinação lateral e fade depois do quarto slot. O geladinho central é sempre o maior.

O título deve alternar entre `CHOCOLATE`, `MORANGO`, `MARACUJÁ`, `NINHO COM NUTELLA` e `COCO`. Faça cada letra entrar com rise/fade; palavras nunca podem ser quebradas no meio. O contador mostra `01` a `05`.

Controles e comportamento:

- botão circular branco com seta para avançar;
- drag horizontal com captura de ponteiro, inércia e snap para o sabor mais próximo;
- clique em qualquer produto do arco leva até ele;
- teclas `←` e `→` mudam o sabor quando o hero está visível;
- Autoplay ligado por padrão, trocando a cada 3200 ms sem interação;
- Autoplay pausa durante drag, interação, aba oculta ou quando o hero está menos de 60% visível;
- cursor `grab` sobre o hero e `grabbing` durante drag;
- partículas dos ingredientes entram, desvanecem e flutuam lentamente ao redor do arco.

Durante a troca, o círculo de cor começa atrás do produto central por volta de 12% da transição e cobre todo o hero em 420 ms. O título antigo sobe e desaparece; o novo entra de baixo com atraso escalonado por letra. O contador faz crossfade curto.

---

## 5. Intro e entrada do hero

Crie um layer `#intro` fixo, com fundo `#e89aab`, vídeo ou composição abstrata de frutas, creme congelado e gotas no ar, e botão `PULAR INTRO`. Inicie a reprodução assim que houver dados suficientes. Mostre o selo circular da marca `GELAÊ` no fim do vídeo, faça um pop de escala/opacidade e entre no hero após aproximadamente 650 ms. O botão Pular entra no hero imediatamente.

Na entrada:

- o body é destravado;
- a nav desce de cima;
- os anéis aparecem com scale/fade;
- botão, contador e Autoplay entram em sequência;
- o arco anima de uma posição inicial negativa até o sabor Morango, índice 1;
- as partículas começam a derivar.

Se a mídia falhar, o hero deve entrar sozinho em no máximo 9 s.

---

## 6. Seção “Por dentro” (`#inside`)

Use uma seção de `500vh` com background `var(--flav)` e um `.pin` sticky de `100svh`. O geladinho viajante ocupa o retângulo `#inProduct` em um frame lógico de 1440 × 900, enquanto a camada frontal fixa fica acima do canvas para headlines, número grande, ícones e legenda.

Mapeie o scroll para quatro etapas. Cada mudança de etapa inicia uma animação temporal de 720 ms por meia-volta de 180°, com ease sine in/out; a animação não deve ser diretamente scrubbed pelo scroll. O produto fica edge-on no meio de cada giro. O texto faz crossfade sincronizado perto de 38% do flip.

Etapas:

| Etapa | Headline | Caption | Ângulo |
|---|---|---|---|
| 01 | FRUTA DE VERDADE | Ingredientes simples. / Sabor de verdade. | 0° |
| 02 | CREMOSO / ATÉ A ÚLTIMA GOTA | Textura macia. / Vontade de repetir. | 180° |
| 03 | FEITO / NO DIA | Produzido com cuidado. / Gelado na medida. | 360° |
| 04 | sabor selecionado, uma palavra por linha | Seu favorito. / Do freezer para você. | 720° |

À medida que o scroll entra na tempestade entre a seção interna e a loja, escureça a camada, mantenha o geladinho girando e lance 20 partículas. Cerca de 70% usam os ingredientes do sabor selecionado; o restante usa ingredientes dos outros sabores. Cada peça deve sair uma única vez, com ângulo, fase, escala e spin determinísticos. Desative a tempestade em reduced motion.

---

## 7. Loja (`#shop`)

Use background creme, headline `PEGUE / O SEU` e a legenda:

`Cinco sabores cremosos. / Ingredientes de verdade. / Escolha o seu (ou prove todos).`

Crie uma grade de cinco cards com gap de 18w. Cada card usa a cor do sabor, borda arredondada, nome em Archivo Black e o PNG do geladinho em destaque. O produto viajante deve pousar exatamente no `.pk` do card do sabor ativo; nesse card, esconda o sprite plano para que apenas o produto 3D apareça.

Interações:

- tilt 3D suave em ponteiros finos;
- press com scale 0.97;
- clique no produto faz squash em três keyframes ao longo de 500 ms;
- botão `+` adiciona um geladinho ao carrinho e dispara voo até o chip da cesta;
- cada botão deve ter `aria-label="Adicionar um geladinho de <sabor> ao carrinho"`;
- no celular, transforme os cards em uma faixa horizontal com snap, sem scroll horizontal no body.

---

## 8. Viajante único: hero → por dentro → card

Em todo frame, o sabor selecionado deve ser uma única instância lógica posicionada entre três estados:

- **A — Hero:** pose atual no arco, incluindo idle float;
- **B — Por dentro:** centro e altura de `#inProduct`, rotação de flip, inclinação de 14° e pequeno bob vertical;
- **C — Card:** centro e altura do `.pk` do sabor ativo, rotação alinhada ao tilt do card, sombra 0.7.

Faça blend linear entre A/B quando a seção interna entra na viewport e entre B/C quando a loja se aproxima. Durante a viagem, os demais produtos do hero desaparecem gradualmente. Em celulares, centralize o card ativo na primeira vez em que C fica visível.

---

## 9. Kit de 3 (`#range`)

Use fundo `#191a1e`, texto creme e a headline:

`MONTE SEU / [3] KIT & / ECONOMIZE R$ 5,00`

O número 3 fica em uma caixa creme arredondada. Um glow radial usa a cor do último sabor escolhido. Mostre três slots de produto sobre o glow, cada um com botão `×`. O kit começa preenchido com o sabor selecionado e os dois próximos sabores na primeira visita à seção, desde que o visitante ainda não tenha interagido com o kit.

Na parte inferior, mostre thumbnails dos cinco sabores; clicar em uma thumbnail preenche o primeiro slot vazio. O botão de compra usa preço editável `R$ 19,90` e fica desabilitado até os três slots estarem preenchidos. Ao comprar:

1. os três geladinhos voam, em sequência, para o chip da cesta;
2. o kit esvazia 60 ms depois;
3. o botão mostra `Adicionado ao carrinho` em verde sálvia por 1600 ms;
4. o botão volta para `Escolha 3 sabores`.

Implemente o voo com cópias fixed-position dos PNGs, começando no retângulo exato de cada origem, passando por um arco elevado em 45% e terminando no centro da cesta. Sob reduced motion, atualize somente a contagem.

---

## 10. Navegação

Nav fixa, z-index 50, com wordmark circular `GELAÊ` à esquerda, pill central com os links `Sabores`, `Por dentro`, `Loja`, `Kit`, e à direita um chip de desconto, cesta com badge e botão `Quero provar`. O highlight branco desliza sob o link ativo. Sobre a loja, use versão clara; sobre o kit escuro, use texto creme e o CTA em verde sálvia.

No celular, a nav tem 64 px no topo e os links ficam em uma barra fixa inferior. Esconda o chip de desconto em telas estreitas.

---

## 11. Responsividade e acessibilidade

- Abaixo de 820 px, use frame do hero de 390 × 780 e frame interno de 390 × 780.
- Hero mobile: título na parte inferior, contador no topo direito e seta acima do título.
- Loja mobile: cards em snap strip de aproximadamente 68vw, sem cortes.
- Kit mobile: glow central, slots menores, thumbnails em largura igual e botão full width.
- Teste visualmente em 1440 × 900, 390 × 844, 320 px, 844 × 390 e 768 × 1024.
- Nunca permita scroll horizontal do body.
- Use `aria-live="polite"` no sabor ativo, `aria-pressed` no Autoplay e labels acessíveis para seta, cesta, sabores e remoção do kit.
- Com `prefers-reduced-motion: reduce`, pule a intro, desligue Autoplay, remova idle float/bob/storm, torne trocas e flips instantâneos e mantenha as partículas estáticas ou escondidas.

---

## 12. Checklist de aceitação

1. A intro entra ou pode ser pulada; o hero começa no sabor Morango.
2. Cinco geladinhos 3D aparecem no arco com perspectiva e sombra macia.
3. Drag, clique, teclado e botão avançam o carrossel com snap, reveal circular, título letter-rise e contador 01–05.
4. Autoplay troca a cada 3,2 s e pode ser pausado.
5. Ao rolar, o geladinho ativo viaja para a seção “Por dentro”; os demais somem.
6. As quatro etapas fazem o produto virar 180° com ease suave; o verso mostra informações editáveis.
7. Uma tempestade única de 20 partículas sai do produto entre a seção interna e a loja.
8. O geladinho pousa no card correto e acompanha tilt/squash.
9. O kit começa com três sabores, permite remover/adicionar e envia os itens para a cesta.
10. Não existe scroll horizontal nem elemento cortado nos tamanhos testados.
11. Os cinco PNGs locais têm transparência e são usados tanto no WebGL quanto nos sprites.

Implemente a experiência como uma única página funcional, sem substituir a animação por screenshots ou placeholders estáticos.
