:::step {"id":"goal","caption":"Lagre tekst i nettleseren så den er der neste gang."}
## Oppdraget

Du skal bygge en notatlapp som husker teksten. Hvis brukeren lukker siden og åpner den igjen, står notatet der fortsatt.

Vanlige variabler i JavaScript forsvinner når siden lastes på nytt. For å huske noe lenger bruker vi `localStorage`. Det er et lite lager i nettleseren som hver nettside har for seg selv.
:::

:::step {"id":"flow","caption":"Lagre tekst i nettleseren så den er der neste gang."}
## Slik samarbeider delene

`localStorage` lagrer tekst under et navn, en såkalt nøkkel. Vi bruker nøkkelen `"notat"`. Vi trenger tre kommandoer:

- `localStorage.setItem("notat", tekst)` lagrer teksten.
- `localStorage.getItem("notat")` henter den igjen.
- `localStorage.removeItem("notat")` sletter den.

Programmet gjør tre ting:

1. Når siden lastes, hentes et eventuelt lagret notat og vises i tekstfeltet.
2. Hver gang brukeren skriver, lagres teksten på nytt.
3. Slett-knappen fjerner notatet både fra lageret og fra tekstfeltet.

**Merk:** I verkstedet husker resultatvinduet notatet bare så lenge vinduet er åpent. Lagre filene på din egen maskin og åpne `index.html` i nettleseren. Da kan du laste siden på nytt og se at notatet er der.
:::

:::step {"id":"html","caption":"Lagre tekst i nettleseren så den er der neste gang."}
## HTML: struktur

`<textarea>` er et tekstfelt med plass til flere linjer. `rows="6"` gjør det seks linjer høyt.

`<label for="notat">` gir feltet en ledetekst. `for` må ha samme verdi som feltets `id`. Da vet skjermlesere hvilket felt teksten hører til, og et klikk på ledeteksten flytter markøren inn i feltet.

`role="status"` gjør at skjermlesere leser opp meldingen når den endres.

:::example html
:::

:::step {"id":"css","caption":"Lagre tekst i nettleseren så den er der neste gang."}
## CSS: utseende

`display: block` setter ledeteksten og tekstfeltet på hver sin linje. `width: 100%` gjør tekstfeltet like bredt som siden. Den lysegule bakgrunnen får feltet til å ligne en notatlapp.

:::example css
:::

:::step {"id":"js","caption":"Lagre tekst i nettleseren så den er der neste gang."}
## JavaScript: oppførsel

- De to første linjene finner tekstfeltet og meldingen. Vi lagrer dem i variabler fordi vi bruker dem flere ganger.
- `notat.value` er teksten i feltet. `localStorage.getItem("notat")` gir `null` hvis ingenting er lagret ennå. `|| ""` betyr «ellers en tom tekst». Uten den ville det stått `null` i feltet første gang.
- `oninput` kjører hver gang innholdet i feltet endres, altså for hver bokstav brukeren skriver eller sletter.
- `localStorage.setItem("notat", notat.value)` lagrer hele teksten under nøkkelen `"notat"`. Den nye teksten erstatter den gamle.
- Slett-knappen fjerner nøkkelen fra lageret og tømmer feltet. `notat.focus()` flytter markøren tilbake til feltet, slik at brukeren kan begynne å skrive med en gang.

:::example js
:::

:::step {"id":"try","caption":"Notatet er der etter at siden er lastet på nytt, og meldingen forteller hva som har skjedd."}
## Utvid prosjektet

1. Vis hvor mange tegn notatet har, for eksempel «Lagret. 42 tegn.» Tips: `notat.value.length`.
2. Legg til et ekstra felt for en overskrift. Lagre det under sin egen nøkkel, for eksempel `"overskrift"`.

**Kontroller resultatet:** Notatet er der etter at siden er lastet på nytt, og meldingen forteller hva som har skjedd.
:::
