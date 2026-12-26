---
name: Blindagem
description: Landing da skill Blindagem: azul, preto e cinza como no GitHub
colors:
  bg: "#0d1117"
  bg-deep: "#010409"
  navy: "#000c20"
  navy-2: "#0a1f44"
  blue: "#2f81f7"
  blue-strong: "#1f6feb"
  blue-soft: "#79b8ff"
  card: "#161b22"
  surface: "#21262d"
  border: "#30363d"
  ink: "#e6edf3"
  muted: "#9198a1"
  light-2: "#c9d1d9"
  gray-tint: "rgba(148, 163, 184, 0.16)"
  white: "#ffffff"
typography:
  display:
    fontFamily: "Google Sans Flex, ui-sans-serif, system-ui, sans-serif"
    fontSize: "92px"
    fontWeight: 700
    lineHeight: 1.02
    letterSpacing: "-0.03em"
  body:
    fontFamily: "Google Sans Flex, ui-sans-serif, system-ui, sans-serif"
    fontSize: "18px"
    fontWeight: 400
    lineHeight: 1.55
  mono:
    fontFamily: "Google Sans Code, ui-monospace, Menlo, Consolas, monospace"
    fontSize: "14.5px"
rounded:
  xs: "8px"
  sm: "10px"
  md: "14px"
  lg: "20px"
  xl: "24px"
  xxl: "28px"
  tab: "16px"
  hero-panel: "26px"
  panel: "32px"
  phone: "34px"
  skip: "12px"
  header: "18px"
  pill: "999px"
spacing:
  section: "150px"
  card-padding: "40px" # instalação/apoio; FAQ 38/42, apoio 32, recurso 14 + cópia 48/56
components:
  button-light:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.bg}"
    rounded: "{rounded.md}"
    padding: "0 30px"
    height: "64px"
  button-blue:
    backgroundColor: "{colors.blue-strong}"
    textColor: "#ffffff"
    rounded: "{rounded.md}"
    height: "56px"
  card:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.xxl}"
---

## Overview

Landing estática em `docs/` (HTML/CSS/JS sem build, sem dependência externa): abre rápido e não depende de terceiro para mostrar o comando. Estrutura, elementos, proporções e animações fiéis à referência indicada pelo dono; conteúdo, comandos e links só da Blindagem. Paleta azul/preto/cinza estilo GitHub dark, com o azul forte escuro do dono nos gradientes.

## Colors

Fundo `#0d1117`, profundidade `#010409`, marinho `#000c20` a `#0a1f44`, acento azul `#1f6feb`/`#2f81f7`, azul suave `#79b8ff` para texto de destaque, cards `#161b22`, bordas `#30363d`, texto `#e6edf3`, secundário `#9198a1`. Hero em gradiente do preto ao marinho e ao azul forte, desaguando no fundo. Nada de laranja, marrom, creme, amarelo, dourado, verde ou vermelho decorativo; status usa azul e cinza.

## Typography

Sans arredondada do sistema, títulos 700 com tracking -0.03em, H1 até 92px, H2 de seção até 58px (painéis escuros e manifesto até 64px; CTA final até 132px, exceção declarada da referência), corpo 18px/1.55, mono só em comandos e rótulos técnicos: comando se distingue de explicação pela letra.

## Layout

Containers alinhados em 1330px (hero, fontes, manifesto, recursos, painel escuro, FAQ), 1280px no exemplo, 1090px em instalação e apoio, 880px no prompt; seções separadas por ~150px, respiro título→conteúdo de 48px, cabeçalho de seção centralizado, subtítulo com medida máxima de 820px. Celular: coluna única, margens de 20px, alvos de toque de 44px.

## Elevation & Depth

Sombras neutras pretas com offset e blur curto; glow só como luz radial azul de fundo (hero, painel escuro, CTA, rodapé), nunca halo colorido em sombra de caixa. Mockups internos achatados: borda hairline ou divisor, sem sombra própria.

## Shapes

Cards com raio de 24px a 28px, botões e comandos 14px, pílulas 999px, header flutuante de vidro com raio 18px, tema adaptativo (escuro/cinza/azul) e hide/show na rolagem.

## Components

Caixa de comando escura com `$`, comando mono e copiar embutido. Abas segmentadas com indicador deslizante (hero e instalação), grade de fontes com hairlines e aba sobreposta, 4 cards de recurso alternados com mockups inclinados, exemplo com conector em Y e painéis de rolagem interna com play/pause, FAQ aberto em grade 2×6 (12 perguntas), CTA final scrubbed pela rolagem com blob azul e título saindo do blur, rodapé preto com wordmark gigante em cor sólida com máscara de fade.

## Do's and Don'ts

- Faça: contraste WCAG AA calculado, `prefers-reduced-motion` respeitado, foco visível, ARIA completa nas abas.
- Faça: números da landing sempre via `data-*`/`site-data.js` sincronizados.
- Não faça: texto em gradiente, ponto pulsante decorativo, grade de fundo decorativa, card dentro de card com sombra, cor quente de qualquer tipo.
