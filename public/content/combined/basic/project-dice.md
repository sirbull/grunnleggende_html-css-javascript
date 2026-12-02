:::step {"id":"goal","caption":"Lag tilfeldige tall og vis dem på siden."}
## Oppdraget

Du skal bygge en terning. Når brukeren trykker på knappen, viser siden et tilfeldig tall fra 1 til 6. Under terningen ser brukeren alle kastene sine.

HTML lager terningen, knappen og historikken. CSS gjør terningen til en firkant med store tall. JavaScript lager det tilfeldige tallet og husker kastene.
:::

:::step {"id":"flow","caption":"Lag tilfeldige tall og vis dem på siden."}
## Slik samarbeider delene

Hvert klikk gjør fire ting i rekkefølge:

1. JavaScript lager et tilfeldig tall fra 1 til 6.
2. Tallet legges til i en liste over alle kast.
3. Terningen viser det nye tallet.
4. Historikken viser hele listen.

Datamaskiner kan ikke trille terning. `Math.random()` gir et tilfeldig desimaltall som er 0 eller større, men alltid mindre enn 1, for eksempel `0.4271`. Vi gjør om dette tallet til et heltall fra 1 til 6.
:::

:::step {"id":"html","caption":"Lag tilfeldige tall og vis dem på siden."}
## HTML: struktur

`<output>` er et element for resultater. Det viser `?` før første kast. `id="terning"` gir elementet et unikt navn som JavaScript kan bruke til å finne det.

`aria-live="polite"` ber skjermlesere lese det nye tallet høyt etter hvert kast.

Knappen har `id="kast"`, så JavaScript kan reagere når den trykkes. Avsnittet `historikk` skal vise alle kastene.

:::example html
:::

:::step {"id":"css","caption":"Lag tilfeldige tall og vis dem på siden."}
## CSS: utseende

`width` og `height` er like store, så terningen blir kvadratisk. `border-radius` runder av hjørnene.

`display: flex` sammen med `justify-content: center` og `align-items: center` plasserer tallet midt i firkanten, både vannrett og loddrett.

`:focus-visible` gir knappen en tydelig ramme når brukeren navigerer med tastaturet.

:::example css
:::

:::step {"id":"js","caption":"Lag tilfeldige tall og vis dem på siden."}
## JavaScript: oppførsel

Vi går gjennom koden linje for linje:

- `let kast = [];` lager et tomt array. Et array er en liste. Her skal alle kastene ligge.
- `onclick` kjører funksjonen hver gang knappen trykkes.
- `Math.random() * 6` gir et desimaltall fra 0 opp til, men ikke med, 6, for eksempel `3.82`.
- `Math.floor()` runder ned til nærmeste heltall. `3.82` blir `3`. Nå har vi et tall fra 0 til 5.
- `+ 1` flytter tallene ett hakk opp, slik at de går fra 1 til 6.
- `kast.push(tall)` legger det nye tallet sist i listen.
- `textContent` bytter teksten i terningen.
- `kast.join(", ")` setter sammen listen til én tekst med komma mellom tallene, for eksempel `4, 1, 6`.

:::example js
:::

:::step {"id":"try","caption":"Terningen viser bare tall fra 1 til 6, og historikken viser hvor mange kast du har gjort."}
## Utvid prosjektet

1. Vis antall kast i historikken, for eksempel «3 kast: 4, 1, 6». Tips: `kast.length` gir antallet i listen.
2. Gjør om terningen til en tolvsidet terning. Hvilket tall må du endre?

**Kontroller resultatet:** Terningen viser bare tall fra 1 til 6, og historikken viser hvor mange kast du har gjort.
:::
