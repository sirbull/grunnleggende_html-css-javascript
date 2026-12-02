:::step {"id":"goal","caption":"Bruk en tidtaker til å oppdatere siden av seg selv."}
## Oppdraget

Du skal bygge en stoppeklokke med tre knapper: **Start**, **Pause** og **Nullstill**. Tiden vises med én desimal, for eksempel `4,3 s`.

Hittil har siden bare endret seg når brukeren trykker på noe. Nå skal JavaScript oppdatere siden av seg selv, ti ganger i sekundet.
:::

:::step {"id":"flow","caption":"Bruk en tidtaker til å oppdatere siden av seg selv."}
## Slik samarbeider delene

Vi bruker to variabler:

- `tideler` teller hvor mange tideler av et sekund som har gått. Verdien `43` betyr 4,3 sekunder.
- `klokke` husker tidtakeren som går. Når klokken står stille, er verdien `null`. `null` betyr «ingenting».

`setInterval` starter en tidtaker. Den kjører en funksjon om og om igjen med fast mellomrom. `clearInterval` stopper tidtakeren.

All oppdatering av siden skjer i én funksjon som heter `vis`. Den viser tiden og bestemmer hvilke knapper som kan trykkes. Start kan ikke trykkes mens klokken går, og Pause kan ikke trykkes når den står stille. Da kan ikke brukeren starte to tidtakere samtidig.
:::

:::step {"id":"html","caption":"Bruk en tidtaker til å oppdatere siden av seg selv."}
## HTML: struktur

Avsnittet med `id="tid"` viser tiden. De tre knappene har hver sin `id`, slik at JavaScript kan finne dem. `div`-en med klassen `knapper` samler knappene, så vi kan plassere dem på rad med CSS.

:::example html
:::

:::step {"id":"css","caption":"Bruk en tidtaker til å oppdatere siden av seg selv."}
## CSS: utseende

`font-size: 4rem` gjør tiden fire ganger større enn vanlig tekst.

`display: flex` legger knappene ved siden av hverandre. `gap` gir mellomrom mellom dem. `flex-wrap: wrap` lar knappene gå over på ny linje hvis skjermen er smal.

:::example css
:::

:::step {"id":"js","caption":"Bruk en tidtaker til å oppdatere siden av seg selv."}
## JavaScript: oppførsel

**Funksjonen `vis`**

- `tideler / 10` gjør tideler om til sekunder. `43 / 10` blir `4.3`.
- `.toFixed(1)` gir alltid én desimal. Da står det `4.0` og ikke bare `4`. Resultatet er en tekst.
- JavaScript bruker punktum i desimaltall. På norsk bruker vi komma, så `.replace(".", ",")` bytter punktumet ut med et komma.
- `disabled` slår av en knapp. `klokke !== null` er `true` når klokken går. Da blir Start avslått. Pause blir avslått når klokken står stille.

**Start-knappen**

- `setInterval(funksjon, 100)` kjører funksjonen hvert 100. millisekund. 1000 millisekunder er ett sekund, så det skjer ti ganger i sekundet.
- Hver gang øker `tideler++` tallet med 1, og `vis()` viser den nye tiden.
- `setInterval` gir tilbake et nummer for tidtakeren. Vi lagrer nummeret i `klokke` slik at vi kan stoppe den senere.

**Pause-knappen**

- `clearInterval(klokke)` stopper tidtakeren. `tideler` beholder verdien sin, så klokken fortsetter der den slapp når du trykker Start igjen.
- `klokke = null` husker at klokken står stille.

**Nullstill-knappen** stopper klokken og setter `tideler` tilbake til 0.

Det siste `vis()`-kallet kjører én gang når siden lastes, slik at knappene har riktig tilstand fra start.

:::example js
:::

:::step {"id":"try","caption":"Tiden vises riktig over ett minutt, og knappene kan bare trykkes når de gir mening."}
## Utvid prosjektet

1. Vis minutter når tiden passerer 60 sekunder, for eksempel `1:05,3`. Tips: `Math.floor(tideler / 600)` gir antall hele minutter.
2. Legg til en **Runde**-knapp som skriver den nåværende tiden i en liste under klokken.

**Kontroller resultatet:** Tiden vises riktig over ett minutt, og knappene kan bare trykkes når de gir mening.
:::
