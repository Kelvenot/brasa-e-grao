# BRASA & GRÃO — Torrefação Artesanal de Altitude

Site vitrine **100% local** em **HTML5, CSS3 modular e JavaScript Vanilla** (zero build step, funciona tanto abrindo `index.html` diretamente no navegador quanto por servidor HTTP local).

## Como abrir

1. **Duplo clique direto:** abra [`index.html`](index.html). Os scripts usam namespace clássico (`window.BrasaEGrao`) para evitar bloqueios CORS de ES modules em `file://`.
2. **Ou via servidor local (opcional):**
   ```powershell
   python -m http.server 8080 --directory "C:\Users\kelvenleite\Documents\Projetos\brasa-e-grao"
   ```
   E acesse `http://localhost:8080`.

Suporta parâmetro de URL `?theme=dark` ou `?theme=light`.

## Destaques visuais e interativos

- **6 artes originais** (hero V60 em cobre martelado, 3 micro-lotes em papel algodão/floresta/terracota, foto editorial da torrefação e gravura botânica de *Coffea arabica*).
- **Design System completo** documentado em [`DESIGN.md`](DESIGN.md) e [`css/tokens.css`](css/tokens.css) (temas **Torra Clara** e **Torra Escura** em 3 camadas de tokens e sombras tingidas em espresso).
- **Canvas 2D atmosférico** no hero com vapor aromático e micro-brasas (pausado fora da viewport e respeitando `prefers-reduced-motion`).
- **Radar Sensorial SVG** com interpolação suave entre os 3 lotes.
- **Curva de Torra Interativa SVG** com scrubber de tempo, temperatura, RoR e descrição de fase.
- **Laboratório de Extração** com 5 métodos, sliders de xícaras/proporção, cronômetro funcional e jarra SVG animada.
- **Transições nomeadas:** *Dark-mode wipe* (`clip-path`), *Number odometer* (somente estatísticas), *Checkmark draw*, *Delete collapse* com *Desfazer (4s)* e *Hide-on-scroll header*.
- **Checklist dos 17 checks** acessível pelo botão *Design System & 17 Checks* no rodapé.
