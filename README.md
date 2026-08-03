# kodyos-site

Landing estática do KODY OS. HTML + CSS + JS puros, sem build.

> ## ⚠️ Este repo não está no ar
>
> `kodyos.eullerlolato.com` é servido pelo repo **[`oileer/kodyos-captura`](https://github.com/oileer/kodyos-captura)**
> (app Next.js, landing "KODY — Acesso Antecipado"), **não** por este.
>
> Este repo está parado desde maio/2026 e não está ligado a nenhum domínio.
> Antes de editar qualquer coisa aqui achando que vai pro ar, confirmar pelo
> `<title>` ou pela presença de `/_next/` no HTML servido pelo domínio.

## Estrutura

```
kodyos-site/
├── index.html
├── styles.css
├── script.js
├── assets/
└── vendor/             ← Lenis + plugin de snap vendorizados (sem CDN)
    ├── lenis.min.js
    ├── lenis-snap.min.js
    └── lenis.css
```

## Motion

Mesmo sistema dos sites do `eullerlolato.com`, mas este é o **único** que tem
estrutura de seções e portanto o único com snap implementado. Serve de
referência para os outros repos.

Origem dos efeitos: acervo `kodyos/referencias/fourdesignestudio` (ver
`EFFECTS.md` lá).

### Scroll suave (Lenis)

`lerp: 0.1`, `anchors: { offset: -80 }` para descontar o header fixo. Sob
`prefers-reduced-motion` — ou se a lib não carregar — o bloco cai num handler
manual de âncora, então os links internos nunca ficam sem resposta.

### Snap entre seções

`lenis/snap` do tipo **`proximity`** com limiar de 12%: só encaixa quando a
rolagem já parou perto do início de uma seção. Seção mais alta que a tela nunca
prende o usuário no meio dela — que é o risco do tipo `mandatory`.

As posições são calculadas com `snap.add(px)` (não `addElement`) justamente para
poder descontar os 80px do header fixo, e são recalculadas em `resize` e no
`load` — as alturas mudam quando as fontes terminam de carregar.

Para desligar: remover o bloco `if (typeof Snap !== 'undefined')` do
`script.js`. Para afrouxar/apertar, mexer em `distanceThreshold`.

### Parallax do coelho

O `.hero-bg-image` já tinha `transform: translateY(-50%)` **e** a animação
`hero-float`. Um `transform` separado de parallax sobrescreveria a animação, por
ser a mesma propriedade — então o `--parallax-y` entra **dentro dos keyframes**
do `hero-float` (ver `styles.css`). Esse é o padrão a seguir sempre que o alvo
do parallax já for animado.

### `html:not(.lenis)`

O Lenis marca `<html class="lenis">` quando assume o scroll; o
`scroll-behavior: smooth` nativo precisa sair do caminho nesse momento, senão os
dois disputam a mesma rolagem. Sem Lenis o nativo segue valendo.
