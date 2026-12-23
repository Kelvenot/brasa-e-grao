# DESIGN.md — BRASA & GRÃO (Torrefação Artesanal de Altitude)

Design system local do site vitrine **BRASA & GRÃO**, derivado diretamente dos princípios destilados no cofre `obsidian-cerebro` (`design-system.md`, `polimento-17-checks.md`, `padroes-hero.md`, `vocabulario-visual.md`, `transicoes-nomeadas.md`, `alinhamento-esquerda-proximidade.md`, `vocabulario-grafico-3d.md`).

---

## 1. Direção Criativa

- **Arquétipo:** Editorial botânico-artesanal de microtorrefação brasileira.
- **Acento de assinatura único:** Cobre escovado (`#B35322` / `#DF8147`) sobre papel alabastro (`#FAF6F0`) no tema **Torra Clara** e espresso profundo (`#130E0B`) no tema **Torra Escura**.
- **Anti-AI Slop:** Zero neon cyberpunk, zero card-itis, zero emojis como ícones, zero texto genérico em embalagens. Todos os ícones são SVGs vetoriais nítidos (`stroke-width: 1.75`, `viewBox` justo).
- **Hierarquia espacial:** Escala de 4 px (`4, 8, 12, 16, 24, 32, 48, 64, 96`), alinhamento à esquerda em todos os cards de produto e proximidade entre código de lote, imagem, perfil sensorial, preço e ação.

---

## 2. Arquitetura de Tokens (3 Camadas)

1. **Primitivos (`css/tokens.css`):** Valores crus derivados de uma única família de matiz (espresso/âmbar/cobre, matiz `~22°–35°`) + acento secundário botânico oliva (`~132°`).
2. **Semânticos:** `--bg-canvas`, `--bg-surface`, `--bg-elevated`, `--text-primary`, `--text-secondary`, `--text-muted`, `--accent-primary`, `--accent-hover`, `--border-subtle`, `--shadow-sm`, `--shadow-md`, `--shadow-lg`. Todos reatribuídos em `[data-theme="dark"]` sem inversão cega.
3. **Componente:** `--header-height`, `--card-radius`, `--btn-radius`, `--ring-focus`, `--ease-editorial`, `--dur-ui`, `--dur-brand`.

### Contraste WCAG Verificado

| Par | Tema Torra Clara | Tema Torra Escura |
|-----|-----------------|-------------------|
| `--text-primary` / `--bg-canvas` | `#1D140F` em `#FAF6F0` (~16.4:1) | `#F7F0E6` em `#130E0B` (~16.6:1) |
| `--text-secondary` / `--bg-canvas` | `#59473B` em `#FAF6F0` (~8.1:1) | `#CBBBA9` em `#130E0B` (~9.8:1) |
| `--text-muted` / `--bg-canvas` | `#766153` em `#FAF6F0` (~5.2:1) | `#A4907E` em `#130E0B` (~6.1:1) |
| `--text-on-accent` / `--accent-primary` | `#FFFBF5` em `#B35322` (~4.8:1) | `#160F0B` em `#DF8147` (~6.8:1) |

---

## 3. Tipografia (2 Famílias)

- **Display / Editorial:** `Fraunces` (fallback: `Georgia, 'Times New Roman', serif`) — usada em `h1`, `h2`, citações e numerais de destaque.
- **Interface / Corpo:** `Plus Jakarta Sans` (fallback: `'Segoe UI', system-ui, sans-serif`) — peso mínimo `400` em corpo e `500`/`600` em botões e metadados (nunca fonte fina em texto pequeno).
- **Códigos e Telemetria:** `.mono-num` com `font-variant-numeric: tabular-nums slashed-zero` para eliminar ambiguidade entre `0` e `O` em lotes (`LOTE #048`).

---

## 4. Transições Nomeadas Escolhidas

Todas respeitam `@media (prefers-reduced-motion: reduce)` e animam prioritariamente `transform`, `opacity` e `clip-path`:

1. **Dark-mode wipe** (`clip-path: circle(...)` via View Transitions API) — transição de assinatura ao alternar entre Torra Clara e Torra Escura.
2. **Number odometer** — apenas nas 4 estatísticas de prova (nunca em preços!).
3. **Checkmark draw** — confirmação do Clube de Degustação e do pedido local na sacola.
4. **Delete collapse** — remoção de item na sacola com barra de **Desfazer (4s)**.
5. **Hide-on-scroll header** — cabeçalho discreto que acompanha o ritmo de leitura.

---

## 5. Checklist de Polimento (17 Checks)

1. Poucas linhas de alinhamento (`max-width: 1240px`, grid consistente).
2. Meta tags, `description`, OpenGraph e favicon SVG próprios.
3. Animações leves em GPU (`transform`, `opacity`, `clip-path`) acima de 24 fps.
4. Todos os tons e neutros na mesma matiz quente (espresso/alabastro).
5. Botões sempre em uma linha (`white-space: nowrap`).
6. Gradientes suavizados nas bordas das imagens sem linha dura.
7. Zero cortado (`slashed-zero`) em códigos de lote e medições.
8. Fade de grupos sobrepostos juntos (evita piscar peça por peça).
9. Destaque ativo dos filtros com espaço reservado para não pular.
10. Semântica de cores consistente via tokens.
11. Anel de foco `:focus-visible` sempre nítido em cobre.
12. `overflow-x: clip` impedindo qualquer rolagem horizontal no celular.
13. Sem fonte fina em texto pequeno.
14. Status e avisos expressos em palavras, nunca apenas em cor.
15. Hero com `min-height: 100svh`.
16. Sombras tingidas em espresso (`rgba(34, 20, 12, ...)`), nunca cinza puro.
17. Aspas penduradas fora do bloco de texto em citações editoriais.
