:::step {"id":"goal","complete":true,"previewOnly":true}
## Dette skal du bygge

Du skal bygge en kalkulator med mørk bakgrunn, et eget display og store taster. Prøv `12 + 7 =` i det ferdige resultatet. Svaret skal bli `19`.

Guiden deler HTML, CSS og JavaScript i små arbeidsoppgaver. Ved hvert steg ser du bare delen du skal skrive nå. **Resultat** viser prosjektet slik det er etter dette steget. **Prøv selv** åpner filene du har bygget opp til samme punkt. Når du vil se hele det ferdige prosjektet, bruker du knappen helt nederst i leksjonen.

Kalkulatoren regner fortløpende: `2 + 3 × 4 =` gir `20`. Den har fire regnearter, desimalkomma, prosent, fortegn, sletting og nullstilling. Den bruker ingen biblioteker eller `eval()`.

Alle navn og kommentarer i koden er på engelsk. Veiledningen er på norsk. Hvert steg har ett mål: skriv en liten del, forutsi resultatet og test før du fortsetter.
:::

:::step {"id":"files","example":false}
## 1. Opprett filene du skal bygge videre på

Lag en mappe som heter `calculator`, og opprett tre tomme filer: `index.html`, `style.css` og `script.js`.

Engelske navn brukes i koden: `number` betyr tall, `digit` betyr siffer og `result` betyr resultat. Forklaringene i guiden er på norsk.

Start med HTML. Deretter legger du til én CSS-del om gangen. Til slutt skriver du JavaScript-funksjonene og kobler dem til knappene.

Følg filnavnet og plasseringen som står i hvert steg. **Legg til** betyr at du beholder det du allerede har skrevet. Vi ber deg uttrykkelig om å erstatte innhold når det er nødvendig.

Du bør kjenne til HTML-elementer, klasser, variabler, `if`/`else`, [funksjoner](#/javascript/basic/js-functions), [for-løkker](#/javascript/basic/js-for) og [klikkhendelser](#/javascript/intermediate/js-events). Åpne din lokale HTML-fil i nettleseren og last siden på nytt når du lagrer.
:::

:::step {"id":"html"}
## 2. Lag et tomt HTML-dokument

**Fil: `index.html`.** Skriv dette i den tomme filen.

`lang="en"` beskriver den engelske teksten i kalkulatoren. `meta charset` sørger for at tegn vises riktig. `meta name="viewport"` gjør at siden får riktig bredde på mobil. `link` kobler inn CSS-filen, og skripttaggen kobler inn JavaScript. `defer` venter med skriptet til HTML-en er lest. Uten `defer` ville skriptet lett etter knapper som ikke finnes ennå.

`<main>` er hovedinnholdet på siden. Klassen `calculator` bruker du i CSS-en senere. `aria-label="Calculator"` gir området et navn som skjermlesere leser opp.

Kommentaren `<!-- next section -->` markerer hvor du skal legge til neste del.

**Før du fortsetter:** Forklar hvilken linje som kobler inn hver av de to andre filene. Resultatet skal foreløpig være en tom side.

```html example
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>My calculator</title>
  <link rel="stylesheet" href="style.css">
  <script src="script.js" defer></script>
</head>
<body>
  <main class="calculator" aria-label="Calculator">
    <!-- next section -->
  </main>
</body>
</html>
```
:::

:::step {"id":"display"}
## 3. Legg inn displayet

**Fil: `index.html`.** Sett denne delen rett foran `<!-- next section -->`. Behold kommentaren til neste steg.

`expression` skal vise for eksempel `12 +`. `result` viser tallet du skriver eller svaret. `output` er et HTML-element for resultater.

Hvert felt får en `id`. En `id` er et unikt navn som bare ett element på siden kan ha. JavaScript bruker disse navnene for å finne feltene og skrive nye tall i dem.

`aria-label` gir feltet et navn for skjermlesere. `aria-live="polite"` ber skjermleseren lese endringer når det passer, og `aria-atomic="true"` gjør at hele tallet leses. Feltet `message` skal senere forklare feil. `role="status"` gjør at skjermlesere også leser opp disse meldingene.

**Kontroller:** Åpne **Resultat**. Du skal se tallet `0`. Det har ikke fått styling ennå.

```html append
<div class="display">
  <p id="expression"></p>
  <output id="result" aria-label="Result" aria-live="polite" aria-atomic="true">0</output>
</div>
<p id="message" class="message" role="status"></p>
```
:::

:::step {"id":"keys"}
## 4. Lag en tom beholder for tastene

**Fil: `index.html`.** Sett delen rett foran `<!-- next section -->`, etter displayet.

Klassen `keys` brukes til plassering. Kommentaren inni beholderen viser hvor tastene skal settes inn. Vi legger til én rad om gangen.

**Sjekk selv:** Hvorfor skal tastene stå inni denne beholderen? Fordi CSS-reglene for rutenettet senere gjelder barna i `.keys`.

```html append
<div class="keys" role="group" aria-label="Calculator keys">
  <!-- next keys -->
</div>
```
:::

:::step {"id":"keys-controls"}
## 5. Legg inn den øverste tasteraden

**Fil: `index.html`.** Sett tastene rett foran `<!-- next keys -->`, inni beholderen.

**Nytt i dette steget: `data-`-attributter.** Et attributt som starter med `data-`, er et attributt du lager selv. Nettleseren gjør ingenting med det. Det er en lapp på knappen som JavaScript kan lese senere. Slik vet skriptet hva hver knapp skal gjøre, uten å lese teksten på knappen.

`data-action` gir knappen en oppgave. `clear` betyr nullstill, `sign` bytter fortegn og `percent` deler på hundre. `data-operator="/"` velger divisjon. `aria-label` gir symbolene forståelige engelske navn.

`type="button"` sier at knappen bare er en vanlig knapp. Uten den kan en knapp i et skjema sende skjemaet. `aria-pressed="false"` sier at regnetasten ikke er valgt. JavaScript endrer verdien til `"true"` når du velger regnearten.

**Kontroller:** Du skal nå ha 4 taster. CSS skal senere plassere hver gruppe på fire i sin egen rad. Tastene regner ikke ennå.

```html append keys
<button type="button" class="clear" data-action="clear" aria-label="Clear">AC</button>
<button type="button" data-action="sign" aria-label="Change sign">±</button>
<button type="button" data-action="percent" aria-label="Percent">%</button>
<button type="button" class="operator" data-operator="/" aria-label="Divide" aria-pressed="false">÷</button>
```
:::

:::step {"id":"keys-high"}
## 6. Legg inn 7, 8 og 9

**Fil: `index.html`.** Sett tastene rett foran `<!-- next keys -->`, inni beholderen.

`data-digit` lagrer sifferet som JavaScript senere skal lese. Gange viser symbolet `×`, men lagrer regnetegnet `*`.

**Kontroller:** Du skal nå ha 8 taster. CSS skal senere plassere hver gruppe på fire i sin egen rad. Tastene regner ikke ennå.

```html append keys
<button type="button" data-digit="7">7</button>
<button type="button" data-digit="8">8</button>
<button type="button" data-digit="9">9</button>
<button type="button" class="operator" data-operator="*" aria-label="Multiply" aria-pressed="false">×</button>
```
:::

:::step {"id":"keys-middle"}
## 7. Legg inn 4, 5 og 6

**Fil: `index.html`.** Sett tastene rett foran `<!-- next keys -->`, inni beholderen.

Bruk samme mønster som i forrige rad. Bytt tallene og bruk `data-operator="-"` på minustasten.

Legg merke til at knappen viser et ekte minustegn, `−`, mens `data-operator` bruker en vanlig bindestrek, `-`. Symbolet på knappen er for brukeren, og attributtet er for JavaScript. JavaScript regner bare med tegnene `+`, `-`, `*` og `/`.

**Kontroller:** Du skal nå ha 12 taster. CSS skal senere plassere hver gruppe på fire i sin egen rad. Tastene regner ikke ennå.

```html append keys
<button type="button" data-digit="4">4</button>
<button type="button" data-digit="5">5</button>
<button type="button" data-digit="6">6</button>
<button type="button" class="operator" data-operator="-" aria-label="Subtract" aria-pressed="false">−</button>
```
:::

:::step {"id":"keys-low"}
## 8. Legg inn 1, 2 og 3

**Fil: `index.html`.** Sett tastene rett foran `<!-- next keys -->`, inni beholderen.

Før du ser på koden, prøv å skrive raden selv fra mønsteret over. Den siste knappen skal velge pluss.

**Kontroller:** Du skal nå ha 16 taster. CSS skal senere plassere hver gruppe på fire i sin egen rad. Tastene regner ikke ennå.

```html append keys
<button type="button" data-digit="1">1</button>
<button type="button" data-digit="2">2</button>
<button type="button" data-digit="3">3</button>
<button type="button" class="operator" data-operator="+" aria-label="Add" aria-pressed="false">+</button>
```
:::

:::step {"id":"keys-bottom"}
## 9. Legg inn sletting, null, komma og likhetstegn

**Fil: `index.html`.** Sett tastene rett foran `<!-- next keys -->`, inni beholderen.

`backspace` sletter siste tegn, `decimal` legger til desimaltegnet og `calculate` gjør regnestykket ferdig. Klassen `equals` gir senere likhetstasten grønn farge.

**Kontroller:** Du skal nå ha 20 taster. CSS skal senere plassere hver gruppe på fire i sin egen rad. Tastene regner ikke ennå. Nå er HTML-en ferdig.

```html append keys
<button type="button" data-action="backspace" aria-label="Delete last digit">⌫</button>
<button type="button" data-digit="0">0</button>
<button type="button" data-action="decimal" aria-label="Decimal separator">,</button>
<button type="button" class="equals" data-action="calculate" aria-label="Equals">=</button>
```
:::

:::step {"id":"css-base"}
## 10. Gi siden et enkelt grunnlag

**Fil: `style.css`.** Legg delen nederst i filen.

Stjernen `*` velger alle elementene på siden. `box-sizing: border-box` gjør at padding og kantlinjer regnes med i bredden. `body` får en lys bakgrunn, en vanlig systemfont og litt luft langs kanten. `line-height: 1.5` gir linjene litt mer luft.

Knapper arver ikke skrifttypen fra siden av seg selv. `font: inherit` ber dem bruke samme skrift som resten av siden. `cursor: pointer` viser en hånd når musen er over en knapp.

**Kontroller:** Åpne **Resultat**. Bakgrunnsfargen og skrifttypen skal ha endret seg.

```css append
* {
  box-sizing: border-box;
}

body {
  margin: 0;
  padding: 20px;
  font-family: system-ui, sans-serif;
  line-height: 1.5;
  background: #e8edf2;
}

button {
  font: inherit;
  cursor: pointer;
}
```
:::

:::step {"id":"css-palette"}
## 11. Gi fargene navn med CSS-variabler

**Fil: `style.css`.** Legg denne delen nederst i filen.

**Nytt i dette steget: CSS-variabler.** Kalkulatoren bruker de samme fargene mange steder. I stedet for å skrive `#344254` på hver tast, gir du fargen et navn én gang og bruker navnet etterpå. Da må du bare endre én linje for å bytte farge.

En CSS-variabel har to deler:

1. **Lag variabelen.** Navnet starter alltid med to bindestreker: `--key: #344254;`. Du velger navnet selv.
2. **Bruk variabelen.** Skriv navnet inni `var()`: `background: var(--key);`. Nettleseren bytter ut `var(--key)` med `#344254`.

Variablene står i regelen for `.calculator`. Da kan alt inni kalkulatoren bruke dem: displayet, tastene og meldingsfeltet. Utenfor kalkulatoren finnes de ikke.

`--background` er bakgrunnen, `--surface` brukes i displayet og `--key` brukes på tastene. CSS-variabler er ikke det samme som variabler i JavaScript, selv om ideen er lik: et navn som tar vare på en verdi.

**Typisk feil:** Glemmer du én bindestrek eller staver navnet ulikt (`--Key` og `--key` er to forskjellige navn), virker ikke fargen. Les mer i [ordlisten om CSS-variabler](#/reference/css-variables).

**Før du fortsetter:** Finn fargen for likhetstasten. Den heter `--green`. Ingenting endrer seg på skjermen ennå. Fargene tas i bruk med `var()` i de neste stegene.

```css append
.calculator {
  --background: #17212e;
  --surface: #263241;
  --key: #344254;
  --text: #f4f7fb;
  --muted: #b9c6d7;
  --orange: #ffab42;
  --red: #ff8a92;
  --green: #43dfb6;
  --shadow: #101925;
}
```
:::

:::step {"id":"css-card"}
## 12. Form kalkulatorkortet

**Fil: `style.css`.** Legg denne delen nederst i filen.

`width: 100%` fyller tilgjengelig plass, mens `max-width` setter øvre grense. `margin: 0 auto` sentrerer kortet. Padding gir luft inni det.

Dette er enda en regel for samme klasse, `.calculator`. Egenskapene legges til fargene du skrev i forrige steg.

Her bruker du variablene for første gang. `background: var(--background)` henter fargen `#17212e`, og `color: var(--text)` henter `#f4f7fb`.

`rgba(255, 255, 255, 0.1)` er hvit farge der det siste tallet sier hvor synlig den er: `0` er usynlig og `1` er helt dekkende. Kantlinjen blir derfor bare et svakt lyst omriss. `border-radius: 28px` runder hjørnene.

`box-shadow: 0 20px 45px …` leses slik: `0` flytter skyggen sidelengs, `20px` flytter den nedover og `45px` gjør den uskarp. Til slutt kommer fargen.

**Prøv selv:** Endre `padding` til `12px`. Forutsi hva som blir trangere, og test før du setter tilbake `24px`.

```css append
.calculator {
  width: 100%;
  max-width: 410px;
  margin: 0 auto;
  padding: 24px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 28px;
  background: var(--background);
  color: var(--text);
  box-shadow: 0 20px 45px rgba(23, 33, 46, 0.15);
}
```
:::

:::step {"id":"css-display"}
## 13. Lag en nedsenket flate for displayet

**Fil: `style.css`.** Legg denne delen nederst i filen.

`inset` legger skyggen inni feltet. Da ser displayet ut som det er senket ned i kalkulatoren. `text-align: right` flytter tallene mot høyre, slik som på en vanlig kalkulator. `overflow-wrap: anywhere` lar et veldig langt tall gå over to linjer i stedet for å stikke ut av feltet.

**Prøv selv:** Fjern bare `inset` og sammenlign. Sett det tilbake før neste steg.

```css append
.display {
  padding: 18px;
  border: 1px solid var(--shadow);
  border-radius: 18px;
  background: var(--surface);
  box-shadow: inset 3px 3px 9px var(--shadow);
  text-align: right;
  overflow-wrap: anywhere;
}
```
:::

:::step {"id":"css-display-text"}
## 14. Skill regnestykket fra svaret

**Fil: `style.css`.** Legg denne delen nederst i filen.

`#` i CSS velger et element etter `id`, mens `.` velger etter klasse. `#expression` viser regnestykket med mindre skrift. `#result` viser svaret større.

`rem` er en størrelse i forhold til sidens vanlige skrift: `2rem` er dobbelt så stort. `min-height: 1.5em` holder av én linjes høyde, også når regnestykket er tomt. `output` er et inline-element, som et ord i en setning. `display: block` gjør at det får hele bredden.

**Sjekk selv:** Hvilken regel bestemmer størrelsen på svaret? Finn `font-size` under `#result`.

```css append
#expression {
  min-height: 1.5em;
  margin: 0 0 8px;
  color: var(--muted);
  font-size: 0.85rem;
}

#result {
  display: block;
  font-size: 2rem;
  line-height: 1.2;
}
```
:::

:::step {"id":"css-message"}
## 15. Sett av plass til en feilmelding

**Fil: `style.css`.** Legg denne delen nederst i filen.

`min-height` holder av plass selv når meldingen er tom. Da flytter ikke tastene seg når en feil vises.

**Prøv selv:** Skriv en kort tekst i HTML-elementet med `id="message"`. Fjern teksten igjen når du har sett plasseringen.

```css append
.message {
  min-height: 1.5em;
  margin: 10px 0;
  color: var(--text);
  font-size: 0.8rem;
}
```
:::

:::step {"id":"css-grid"}
## 16. Legg tastene i fire kolonner

**Fil: `style.css`.** Legg denne regelen nederst i filen.

`display: grid` lager rutenettet. `repeat(4, 1fr)` gir fire like brede kolonner. `gap: 12px` setter samme mellomrom mellom alle tastene.

Knappene fyller radene i HTML-rekkefølge. De fire første blir øverste rad.

**Kontroller:** Åpne **Resultat**. Du skal se fem rader med fire taster i hver. I dette steget endrer vi bare plasseringen.

```css append
.keys {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
}
```
:::

:::step {"id":"css-buttons"}
## 17. Gi knappene størrelse og dybde

**Fil: `style.css`.** Legg denne regelen nederst i filen, etter rutenettet.

`.keys button` betyr «alle knapper inni elementet med klassen `keys`». Mellomrommet mellom de to delene betyr «inni».

`min-height: 56px` gjør tastene store nok til å treffe. `min-width: 0` lar dem krympe på smale skjermer. `padding: 12px 4px` gir 12 piksler luft over og under og 4 piksler på sidene. `border-radius` runder hjørnene.

`box-shadow: 0 4px 0` flytter skyggen 4 piksler ned uten å gjøre den uskarp. Den ser ut som en fast kant under knappen, slik at tasten ser ut til å stå litt opp fra kalkulatoren. `font-weight: 600` gjør teksten på tastene litt fetere.

**Kontroller:** Tastene skal bli større og mørke. De skal fortsatt stå i fire kolonner. Fargene for regnetastene kommer i neste steg.

```css append
.keys button {
  min-width: 0;
  min-height: 56px;
  padding: 12px 4px;
  border: 1px solid var(--surface);
  border-radius: 16px;
  background: var(--key);
  color: var(--text);
  box-shadow: 0 4px 0 var(--shadow);
  font-size: 1.15rem;
  font-weight: 600;
}
```
:::

:::step {"id":"css-colors"}
## 18. Skill regnetastene fra tallene

**Fil: `style.css`.** Legg delen nederst i filen.

Gi regnetastene oransje bakgrunn, nullstilling rød og likhetstegnet grønn. Tekstfargene er valgt slik at symbolene er lette å lese.

CSS-selektoren `.keys .operator` betyr «elementer med klassen operator inni beholderen med klassen keys». **Kontroller:** Talltastene skal fortsatt være mørke.

```css append
.keys .operator {
  background: var(--orange);
  color: #231b0e;
}

.keys .clear {
  background: var(--red);
  color: #30151b;
}

.keys .equals {
  background: var(--green);
  color: #102c23;
}
```
:::

:::step {"id":"css-feedback"}
## 19. Vis når en tast trykkes, er valgt eller har fokus

**Fil: `style.css`.** Legg delen nederst i filen.

Ordene etter kolon kalles *pseudoklasser*. De gjelder bare når knappen er i en bestemt tilstand.

`:active` gjelder mens knappen trykkes. `transform: translateY(3px)` flytter den 3 piksler ned, og skyggen blir mindre. Da ser det ut som knappen trykkes inn.

`:focus-visible` gir en tydelig ramme ved tastaturnavigasjon. `outline-offset` legger rammen litt utenfor knappen.

`[aria-pressed="true"]` er en attributtselektor. De firkantede klammene velger elementer som har akkurat dette attributtet og denne verdien. Regelen virker når JavaScript har markert valgt regneart.

**Kontroller:** Bruk Tab for å finne fokusrammen. Trykk og hold en knapp med musen for å se at den beveger seg. Den regner ikke ennå.

```css append
.keys button:active {
  transform: translateY(3px);
  box-shadow: 0 1px 0 var(--shadow);
}

.keys [aria-pressed="true"] {
  border: 3px solid var(--text);
}

button:focus-visible {
  outline: 3px solid var(--text);
  outline-offset: 4px;
}
```
:::

:::step {"id":"css-responsive"}
## 20. Tilpass kortet til smale skjermer

**Fil: `style.css`.** Legg delen nederst i filen.

`@media` lager en regel som bare gjelder i noen situasjoner. Denne gjelder når nettleservinduet er høyst 400 piksler bredt. Da reduserer vi luften inni kortet, så tastene får mer plass.

**Kontroller:** Gjør nettleservinduet smalt. Alle fire kolonnene skal få plass. Nå er CSS-en ferdig.

```css append
@media (max-width: 400px) {
  .calculator {
    padding: 16px;
  }
}
```
:::

:::step {"id":"js-state"}
## 21. Finn elementene og lag startverdiene

**Fil: `script.js`.** Legg delen nederst i filen.

`querySelector` finner ett element, mens `querySelectorAll` finner en samling knapper. Teksten i parentesen er en CSS-selektor, akkurat som i `style.css`. `'[data-operator]'` finner alle elementer som har attributtet `data-operator`, altså de fire regnetastene.

De fem første linjene bruker `const`, fordi de alltid skal peke på de samme elementene. De seks neste bruker `let`, fordi verdiene endres når du trykker på tastene.

Variablene under husker hva som skjer mellom klikk: `input` er teksten på displayet, `storedNumber` er venstre tall, og `operator` er valgt regneart. `null` betyr at vi ikke har valgt en verdi ennå.

`waitingForNumber` sier om neste siffer skal erstatte displayet. `expressionText` husker forklaringen over tallet, og `hasError` sier om noe gikk galt.

**Kontroller:** Sammenlign navnene etter `#` og `.` med HTML-en din. Knappene kobles til etter at funksjonene er skrevet.

```js append
const result = document.querySelector('#result');
const expression = document.querySelector('#expression');
const message = document.querySelector('#message');
const buttons = document.querySelectorAll('.keys button');
const operatorButtons = document.querySelectorAll('[data-operator]');

// Keep text while typing; use numbers when calculating.
let input = '0';
let storedNumber = null;
let operator = null;
let waitingForNumber = false;
let expressionText = '';
let hasError = false;
```
:::

:::step {"id":"trace","example":false}
## 22. Følg ett regnestykke gjennom variablene

For `12 + 7 =` trenger kalkulatoren å huske følgende:

| Etter tastetrykk | input | storedNumber | operator | waitingForNumber |
| --- | --- | --- | --- | --- |
| AC | `'0'` | `null` | `null` | `false` |
| 1, så 2 | `'12'` | `null` | `null` | `false` |
| + | `'12'` | `12` | `'+'` | `true` |
| 7 | `'7'` | `12` | `'+'` | `false` |
| = | `'19'` | `null` | `null` | `true` |

Vi lagrer inntastingen som tekst, slik at `'1' + '2'` blir `'12'`. Når vi skal regne, gjør vi teksten om med `Number()`.

**Sjekk forståelsen:** Hvorfor er ikke startverdien til `storedNumber` nulltallet `0`? Fordi `0` er et gyldig tall i et regnestykke. `null` betyr at ingen verdi er lagret.
:::

:::step {"id":"js-format"}
## 23. Vis komma og kjente regnesymboler

**Fil: `script.js`.** Legg delen nederst i filen.

`formatNumber()` gjør en verdi om til tekst og erstatter punktum med komma. Vi bruker fortsatt punktum inni JavaScript: `Number('1.5')` gir et tall, mens `Number('1,5')` ikke gjør det.

`formatOperator()` bruker vanlige `if`/`else`-valg for å vise `×`, `÷` og `−`. Disse funksjonene endrer bare teksten som skal vises. De utfører ingen beregning.

**Prøv lokalt:** Når du har lagret filen og lastet siden på nytt, skriv `formatNumber('1.5')` i nettleserens konsoll. Svaret skal være teksten `'1,5'`.

```js append
function formatNumber(value) {
  return String(value).replace('.', ',');
}

function formatOperator(symbol) {
  if (symbol === '*') {
    return '×';
  } else if (symbol === '/') {
    return '÷';
  } else if (symbol === '-') {
    return '−';
  } else {
    return '+';
  }
}
```
:::

:::step {"id":"js-display"}
## 24. Vis verdiene på skjermen

**Fil: `script.js`.** Legg denne delen nederst i filen.

`updateDisplay()` viser enten `Error` eller den aktuelle inntastingen. Deretter vises teksten over tallet. `textContent` er teksten inni et HTML-element. Når du gir den en ny verdi, endres teksten på siden.

Funksjonen er det eneste stedet som skriver til displayet. De andre funksjonene endrer bare variablene. Hvis displayet viser noe feil, vet du at feilen ligger i en variabel.

Den siste linjen kaller `updateOperatorButtons()`, som du skal skrive i neste steg. Vent derfor med å kjøre `updateDisplay()` til begge funksjonene er på plass.

**Sjekk selv:** Pek på variabelen som styrer om skjermen viser en feil.

```js append
function updateDisplay() {
  if (hasError) {
    result.textContent = 'Error';
  } else {
    result.textContent = formatNumber(input);
  }
  expression.textContent = expressionText;
  updateOperatorButtons();
}
```
:::

:::step {"id":"js-active-operator"}
## 25. Marker valgt regneart

**Fil: `script.js`.** Legg denne delen nederst i filen.

Løkken undersøker én regnetast om gangen. Bare knappen som har samme regnetegn som `operator`, blir markert.

`button.dataset.operator` leser verdien i `data-operator` fra HTML-en, for eksempel `'+'`. `setAttribute()` endrer et attributt. Når `aria-pressed` blir `"true"`, får knappen rammen fra CSS-regelen i steg 19.

**Prøv lokalt:** Skriv `operator = "+"` og deretter `updateDisplay()` i nettleserens konsoll. Plussknappen skal få en ramme. Sett `operator = null` etterpå.

```js append
function updateOperatorButtons() {
  for (let index = 0; index < operatorButtons.length; index = index + 1) {
    const button = operatorButtons[index];
    if (button.dataset.operator === operator) {
      button.setAttribute('aria-pressed', 'true');
    } else {
      button.setAttribute('aria-pressed', 'false');
    }
  }
}
```
:::

:::step {"id":"js-reset"}
## 26. Lag nullstilling før du regner

**Fil: `script.js`.** Legg delen nederst i filen.

`clearCalculator()` setter alle seks variablene tilbake til start og tømmer meldingsfeltet.

Det er ikke nok å skrive `0` på skjermen. Vi må også glemme det gamle tallet og regnetegnet, ellers kunne neste klikk fortsatt et gammelt regnestykke.

**Kontroller:** Se at variablene får de samme verdiene som i starten av filen. `clearCalculator()` endrer verdiene; `updateDisplay()` viser dem.

```js append
function clearCalculator() {
  input = '0';
  storedNumber = null;
  operator = null;
  waitingForNumber = false;
  expressionText = '';
  hasError = false;
  message.textContent = '';
}
```
:::

:::step {"id":"js-prepare-input"}
## 27. Forbered en ny inntasting

**Fil: `script.js`.** Legg denne delen nederst i filen.

Denne lille funksjonen brukes av både talltaster og desimaltasten. Den rydder før et nytt tegn legges til. Les de tre `if`-setningene én om gangen:

1. Vises det en feil, nullstiller vi alt først.
2. Venter vi på et nytt tall, starter vi med `'0'`. Det skjer etter en regnetast eller etter `=`. Etter et ferdig svar skal neste siffer starte et nytt tall, ikke legges bak svaret.
3. Er ingen regneart valgt, var forrige handling `=`. Da fjerner vi det gamle regnestykket over tallet.

**Forutsi:** Hva blir `input` når `waitingForNumber` er `true` og funksjonen kjøres? Svaret er teksten `"0"`.

```js append
function prepareInput() {
  if (hasError) {
    clearCalculator();
  }
  if (waitingForNumber) {
    input = '0';
    waitingForNumber = false;
    if (operator === null) {
      expressionText = '';
    }
  }
}
```
:::

:::step {"id":"js-input"}
## 28. Legg til ett siffer

**Fil: `script.js`.** Legg denne delen nederst i filen.

Først kaller vi `prepareInput()` fra forrige steg. Den rydder hvis vi starter på et nytt tall. Deretter legger vi til sifferet.

Sifrene er tekst, så `+` setter dem sammen: `'1' + '2'` blir `'12'`. Særtilfellet `'0'` hindrer innledende nuller, slik at `0` og så `5` blir `5`, ikke `05`. `'-0'` er et negativt tall uten sifre ennå. Det lager du med `±` i steg 35.

**Prøv lokalt:** Kjør `enterDigit("1")`, så `enterDigit("2")` og `updateDisplay()`. Du skal se `12`. Forklar hvorfor teksten settes sammen i siste `else`.

```js append
function enterDigit(digit) {
  prepareInput();
  if (input === '0') {
    input = digit;
  } else if (input === '-0') {
    input = '-' + digit;
  } else {
    input = input + digit;
  }
}
```
:::

:::step {"id":"js-decimal"}
## 29. Tillat bare ett desimaltegn

**Fil: `script.js`.** Legg denne delen nederst i filen.

Denne funksjonen bruker samme `prepareInput()` som talltastene. `includes('.')` gir `true` hvis teksten allerede har et punktum. Utropstegnet `!` betyr «ikke», så `!input.includes('.')` leses som «hvis teksten ikke har punktum». Punktum legges bare til hvis det ikke finnes fra før.

Inni JavaScript lagrer vi punktum, selv om knappen viser komma. `formatNumber()` gjør punktumet om til komma når tallet vises.

**Prøv lokalt:** Kjør `clearCalculator()`, `enterDecimal()` to ganger, `enterDigit("5")` og `updateDisplay()`. Displayet skal vise `0,5`, med bare ett desimaltegn.

```js append
function enterDecimal() {
  prepareInput();
  if (!input.includes('.')) {
    input = input + '.';
  }
}
```
:::

:::step {"id":"js-arithmetic"}
## 30. Regn med to tall og ett regnetegn

**Fil: `script.js`.** Legg delen nederst i filen.

`calculate()` tar imot venstre tall, regnetegnet og høyre tall. Hvert valg returnerer én beregning. Her er tallene ekte tall, ikke tekst, så `+` legger dem sammen: `12 + 7` blir `19`.

Funksjonen bruker ingen av variablene øverst i filen. Den får alt den trenger gjennom parameterne. Derfor kan du teste den alene i konsollen.

`&&` betyr at begge betingelsene må stemme: Ved divisjon må regnetegnet være `/`, og høyre tall må være forskjellig fra null. Et ugyldig tilfelle returnerer `NaN`, som betyr «Not a Number».

**Prøv lokalt:** `calculate(12, '+', 7)` skal gi `19`. `calculate(8, '/', 0)` skal gi `NaN`. Funksjonen skriver ikke svaret til displayet.

```js append
function calculate(leftNumber, symbol, rightNumber) {
  if (symbol === '+') {
    return leftNumber + rightNumber;
  } else if (symbol === '-') {
    return leftNumber - rightNumber;
  } else if (symbol === '*') {
    return leftNumber * rightNumber;
  } else if (symbol === '/' && rightNumber !== 0) {
    return leftNumber / rightNumber;
  } else {
    return NaN;
  }
}
```
:::

:::step {"id":"js-save"}
## 31. Kontroller og lagre et beregnet svar

**Fil: `script.js`.** Legg delen nederst i filen.

`Number.isFinite()` godtar bare vanlige tall. Den sier nei til `NaN` fra divisjon med null og til `Infinity`, som betyr et tall som er for stort. Ved feil nullstiller vi, setter `hasError` og skriver en forklaring. Rekkefølgen er viktig: `clearCalculator()` tømmer meldingsfeltet, så meldingen må skrives etterpå.

Linjene med `rounded`, `cleanNumber` og `input` gjør én ting hver:

1. `toPrecision(12)` avrunder til 12 sifre og gir tekst, for eksempel `'0.300000000000'`.
2. `Number()` gjør teksten om til tallet `0.3`. De ekstra nullene forsvinner.
3. `String()` lagrer tallet som tekst i `input`, slik at det kan vises og redigeres.

Datamaskiner kan ikke lagre alle desimaltall helt nøyaktig. Uten avrunding blir `0.1 + 0.2` til `0,30000000000000004`.

Vi bruker 12 gjeldende sifre. Det gir ikke eksakt desimalregning. `true` betyr at svaret ble lagret; `false` betyr at noe gikk galt.

**Prøv lokalt:** Kjør `storeResult(0.1 + 0.2)`, så `updateDisplay()`. Du skal se `0,3`.

```js append
function storeResult(number) {
  if (!Number.isFinite(number)) {
    clearCalculator();
    hasError = true;
    message.textContent = 'Cannot divide by zero or display this number. Enter a new number.';
    return false;
  }
  // Round floating-point noise, such as 0.30000000000000004.
  const rounded = number.toPrecision(12);
  const cleanNumber = Number(rounded);
  input = String(cleanNumber);
  return true;
}
```
:::

:::step {"id":"js-operator"}
## 32. Husk tallet når en regneart velges

**Fil: `script.js`.** Legg delen nederst i filen.

Først gjør vi inntastingen om til et tall. Har vi allerede to tall og en regneart, regner vi ut mellomresultatet. `operator !== null` betyr at en regneart er valgt. `!waitingForNumber` betyr at høyre tall er skrevet.

Deretter lagrer vi tallet, velger neste regneart og venter på et nytt tall. `expressionText` får teksten som skal stå over displayet.

Legg merke til at vi skriver `Number(input)` en gang til i stedet for å bruke `number`. Har vi regnet ut et mellomresultat, har `storeResult()` lagt svaret i `input`. Det er svaret som skal huskes, ikke det siste tallet du skrev.

**Følg valgene:** I `8 + × 2` bytter vi bare fra pluss til gange. I `8 + 2 × 3` regner vi først ut `8 + 2`. Det er derfor denne kalkulatoren regner fortløpende.

```js append
function chooseOperator(nextOperator) {
  if (hasError) {
    return;
  }
  const number = Number(input);
  if (operator !== null && !waitingForNumber) {
    const answer = calculate(storedNumber, operator, number);
    const isValid = storeResult(answer);
    if (!isValid) {
      return;
    }
  }
  storedNumber = Number(input);
  operator = nextOperator;
  waitingForNumber = true;
  expressionText = formatNumber(input) + ' ' + formatOperator(operator);
}
```
:::

:::step {"id":"js-equals"}
## 33. Gjør regnestykket ferdig med likhetstegnet

**Fil: `script.js`.** Legg delen nederst i filen.

Den første betingelsen stopper oss hvis vi har en feil, mangler regneart eller fortsatt venter på høyre tall. `||` betyr «eller».

Deretter bygger vi historikkteksten, regner ut og kontrollerer svaret. `!isValid` betyr at kontrollen ikke lyktes. Da stopper vi før vi lagrer mer.

Teksten `text` må lages før `storeResult()`. Når `storeResult()` har kjørt, inneholder `input` svaret, og ikke lenger det høyre tallet.

Et gyldig svar avslutter regnestykket. Neste siffer starter på nytt, mens en regnetast kan bruke svaret videre. Et ekstra trykk på `=` gjør ingenting.

**Prøv lokalt:** Kjør `clearCalculator()`, `enterDigit('8')`, `chooseOperator('+')`, `enterDigit('2')`, `calculateResult()` og `updateDisplay()`. Du skal se `10`.

```js append
function calculateResult() {
  // Wait until both numbers and an operator have been entered.
  if (hasError || operator === null || waitingForNumber) {
    return;
  }
  const rightNumber = Number(input);
  const text = formatNumber(storedNumber) + ' ' + formatOperator(operator) + ' ' + formatNumber(input) + ' =';
  const answer = calculate(storedNumber, operator, rightNumber);
  const isValid = storeResult(answer);
  if (!isValid) {
    return;
  }
  expressionText = text;
  storedNumber = null;
  operator = null;
  waitingForNumber = true;
}
```
:::

:::step {"id":"js-delete"}
## 34. Slett siste tegn i inntastingen

**Fil: `script.js`.** Legg delen nederst i filen.

`slice(0, -1)` lager teksten uten det siste tegnet. En tom tekst eller et enslig minus blir erstattet med `'0'`.

Vi redigerer bare en pågående inntasting. Et ferdig svar blir stående. Etter en feil lar slettetasten nullstille kalkulatoren.

**Prøv lokalt:** Start med `clearCalculator()`, skriv tre sifre med `enterDigit()`, og kjør `deleteDigit()` og `updateDisplay()`. Bare to sifre skal stå igjen.

```js append
function deleteDigit() {
  if (hasError) {
    clearCalculator();
    return;
  }
  // Only edit a number while it is being entered.
  if (waitingForNumber) {
    return;
  }
  input = input.slice(0, -1);
  if (input === '' || input === '-') {
    input = '0';
  }
}
```
:::

:::step {"id":"js-sign"}
## 35. Bytt mellom positivt og negativt tall

**Fil: `script.js`.** Legg delen nederst i filen.

`startsWith('-')` undersøker om teksten begynner med minus. Gjør den det, fjerner vi tegnet med `slice(1)`. Ellers legger vi til et minus.

Funksjonen har tre deler:

1. Venter en regneart på høyre tall, starter vi med `'-0'`. Da kan brukeren trykke `8 × ± 2 =` og få `-16`.
2. Står det et ferdig svar, fjerner vi regnestykket over det. Svaret blir et nytt tall du kan endre.
3. Ellers legger vi til eller fjerner minus foran teksten.

Den siste linjen setter `waitingForNumber` til `false`. Da kan du skrive videre på tallet.

**Kontroller:** Minustasten velger subtraksjon. Det er `±` som endrer fortegnet på tallet.

```js append
function changeSign() {
  if (hasError) {
    return;
  }
  if (waitingForNumber && operator !== null) {
    input = '-0';
    waitingForNumber = false;
    return;
  }
  if (waitingForNumber) {
    expressionText = '';
  }
  if (input.startsWith('-')) {
    input = input.slice(1);
  } else {
    input = '-' + input;
  }
  waitingForNumber = false;
}
```
:::

:::step {"id":"js-percent"}
## 36. Del det aktuelle tallet på hundre

**Fil: `script.js`.** Legg delen nederst i filen.

Her bruker vi bare én prosentregel: det aktuelle tallet deles på `100`.

Vi bruker den samme funksjonen for å kontrollere og lagre svaret. Når en regneart venter på et nytt tall, gjør prosentknappen ingenting før tallet er skrevet.

Parentesen i den første `if`-setningen samler to betingelser til én: «en regneart venter på et nytt tall». `||` betyr «eller», så funksjonen stopper ved en feil eller når høyre tall mangler.

**Eksempel:** `200 × 20 % =` skal gi `40`. `%` gjør `20` om til `0.2`, og `=` regner ut `200 × 0.2`. Kalkulatoren regner ikke automatisk ut en rabatt ved å trykke pluss eller minus og prosent.

```js append
function percent() {
  if (hasError || (waitingForNumber && operator !== null)) {
    return;
  }
  const number = Number(input);
  const answer = number / 100;
  const isValid = storeResult(answer);
  if (isValid) {
    if (operator === null) {
      expressionText = '';
    }
    waitingForNumber = false;
  }
}
```
:::

:::step {"id":"js-controls"}
## 37. Velg handling for kontrolltastene

**Fil: `script.js`.** Legg denne delen nederst i filen.

Kontrolltastene sender navn som `decimal`, `clear` og `backspace`. Hvert navn fører til en funksjon du allerede har skrevet.

**Sjekk selv:** Hvilken funksjon vil kjøre for `backspace`? Finn den aktuelle grenen før du går videre.

```js append
function handleControl(action) {
  if (action === 'decimal') {
    enterDecimal();
  } else if (action === 'calculate') {
    calculateResult();
  } else if (action === 'clear') {
    clearCalculator();
  } else if (action === 'backspace') {
    deleteDigit();
  } else if (action === 'sign') {
    changeSign();
  } else if (action === 'percent') {
    percent();
  }
}
```
:::

:::step {"id":"js-route"}
## 38. La alle handlinger oppdatere skjermen

**Fil: `script.js`.** Legg denne delen nederst i filen.

Talltaster og regnetaster trenger en verdi i tillegg til handlingsnavnet, for eksempel `'7'` eller `'+'`. De andre knappene sendes videre til `handleControl()`. De trenger ingen verdi, så `value` er da `undefined`.

Til slutt kjøres `updateDisplay()`. Derfor trenger ikke hver regnefunksjon egen kode som endrer HTML-en.

**Sjekk selv:** Følg kallet `handleAction("digit", "7")`. Hvilken funksjon kjøres først, og hvilken kjøres til slutt?

```js append
function handleAction(action, value) {
  if (action === 'digit') {
    enterDigit(value);
  } else if (action === 'operator') {
    chooseOperator(value);
  } else {
    handleControl(action);
  }
  updateDisplay();
}
```
:::

:::step {"id":"js-click"}
## 39. Les oppgaven fra knappen som ble trykket

**Fil: `script.js`.** Legg denne delen nederst i filen.

Nettleseren gir funksjonen et `event`-objekt når knappen trykkes. Det inneholder informasjon om klikket. `event.currentTarget` er knappen som lytteren er festet til. `dataset.digit` leser `data-digit`, og `dataset.action` leser `data-action`.

`undefined` betyr her at attributtet mangler. Vi undersøker først talltastene, så regnetastene og til slutt kontrolltastene.

**Sjekk selv:** Finn hvilke HTML-attributter som brukes på knappen med teksten `7`. Knappene blir aktive når du legger til løkken i neste steg.

```js append
function handleClick(event) {
  // currentTarget is the button that owns this listener.
  const button = event.currentTarget;
  if (button.dataset.digit !== undefined) {
    handleAction('digit', button.dataset.digit);
  } else if (button.dataset.operator !== undefined) {
    handleAction('operator', button.dataset.operator);
  } else {
    handleAction(button.dataset.action);
  }
}
```
:::

:::step {"id":"js-connect-buttons"}
## 40. Koble alle knappene til klikkfunksjonen

**Fil: `script.js`.** Legg denne delen nederst i filen.

Nå registrerer du samme funksjon på hver knapp. Telleren starter på null, og `index = index + 1` går videre til neste knapp.

Vi skriver `handleClick` uten parenteser. Nettleseren skal vente med å kalle funksjonen til knappen trykkes.

**Kontroller i Resultat:** Prøv `12 + 7 =`, AC og sletting. Alle knappene skal nå virke. Nå er JavaScript-en ferdig. Velg én knapp og forklar veien fra HTML-attributtet til regnefunksjonen.

```js append
for (let index = 0; index < buttons.length; index = index + 1) {
  buttons[index].addEventListener('click', handleClick);
}
```
:::

:::step {"id":"test","example":false}
## 41. Test det ferdige prosjektet

Du har nå lagt til alle delene. Åpne **Resultat** i forrige steg. Det bruker koden fra arbeidsstegene, ikke en annen ferdig versjon.

Trykk AC før hver rad:

| Prøv dette | Forventet resultat |
| --- | --- |
| `12 + 7 =` | `19` |
| `9 − 12 =` | `-3` |
| `6 × 7 =` | `42` |
| `8 ÷ 2 =` | `4` |
| `0,1 + 0,2 =` | `0,3` |
| `1 , , 2` | `1,2`, bare ett komma |
| `0 0 5` | `5` |
| `1 2 3`, så slett | `12` |
| `8 + × 2 =` | `16` |
| `2 + 3 × 4 =` | `20` |
| `8 × ± 2 =` | `-16` |
| `200 × 20 % =` | `40` |
| `9 ÷ 0 =` | `Error` og en forklaring |
| Skriv `5` etter feilen | Ny inntasting med `5` |
| `2 + 3 = × 4 =` | `20` |

Test at AC fjerner en ventende regneart, og at et ekstra trykk på `=` ikke gjør noe. Gå gjennom knappene med Tab og kontroller fokusrammen. Gjør nettleservinduet 320 piksler bredt og se at alt får plass.
:::

:::step {"id":"extend","example":false}
## 42. Prøv én liten utvidelse

Start med en endring du kan kontrollere:

- Endre en farge i CSS-variablene. Se at teksten fortsatt er lett å lese.
- Endre avrundingen på knappene. Behold fokusrammen.
- Legg til kvadratrot som en egen handling. Bestem først hva som skal skje med negative tall.
- Lagre ferdige regnestykker i et array, og vis de fem siste med `textContent`.

Parenteser og vanlig matematisk regnerekkefølge er et eget videreprosjekt. Det krever at du lagrer og tolker hele uttrykket.

Bruk **Prøv selv i kodeverkstedet** nederst i leksjonen hvis du vil åpne hele den ferdige koden samlet. Du har bygget den samme flyten steg for steg: knappetrykk, handling, beregning og visning.
:::
