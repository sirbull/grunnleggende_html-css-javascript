:::step {"id":"goal","caption":"Prøv den ferdige kalkulatoren. Bytt mellom mørkt og lyst tema."}
## Dette skal du bygge

En kalkulator er et godt prosjekt når du vil forstå hvordan HTML, CSS og JavaScript virker sammen. Her bygger du en med eget display, et rutenett med store taster og knapper som ser ut som de kan trykkes ned. Det mørke temaet har oransje regnetaster, rød nullstilling og en grønn likhetstast. Du kan også bytte til en lys utgave.

Åpne **Resultat** og prøv `12 + 7 =`. Svaret skal være `19`. Prøv også **Lyst tema**. Hele prosjektet bruker vanlige nettleserfunksjoner, uten biblioteker, eksterne fonter eller bilder.

Du får fire regnearter, desimalkomma, prosent, positive og negative tall, sletting, nullstilling og tastaturstøtte. Underveis lærer du å skille tallet på skjermen fra tallverdien vi regner med.

Dette er en kalkulator som regner **fortløpende**: `2 + 3 × 4 =` gir `20`, fordi `2 + 3` regnes ut når du velger gange. Den har ikke parenteser eller regnerekkefølgen til en vitenskapelig kalkulator. Et ekstra trykk på `=` gjentar heller ikke siste operasjon.

:::example html
:::

:::step {"id":"files","example":false}
## 1. Opprett tre filer

Lag en mappe som heter `kalkulator`, med disse filene:

```text
kalkulator/
  index.html
  style.css
  script.js
```

HTML beskriver displayet og tastene. CSS styrer farger, størrelse og plassering. JavaScript husker det du skriver og utfører regnestykket.

Du bør kjenne til HTML-elementer, CSS-klasser, variabler, `if`/`else`, funksjoner og enkle løkker før du begynner. Se gjerne leksjonene om [CSS Grid](#/css/intermediate/css-grid), [funksjoner](#/javascript/basic/js-functions), [for-løkker](#/javascript/basic/js-for) og [klikkhendelser](#/javascript/intermediate/js-events) først. Sett av omtrent en time, gjerne mer hvis du skriver alt selv.

Kodepanelene i guiden viser de komplette filene. Kopier **HTML-kode** til `index.html`, **CSS-kode** til `style.css` og **JavaScript-kode** til `script.js`. Bygg gjerne HTML og CSS først, og vent med JavaScript til du har lest forklaringene. Korte kodeblokker i teksten forklarer utdrag; de skal ikke limes inn en ekstra gang.

Jobb i denne rekkefølgen: struktur, utseende, talltaster og regning. Test `12 + 7 =` før du prøver prosent og fortegn. Temabytte og egne tastatursnarveier er tillegg du kan ta til slutt. Koden bruker vanlige funksjoner, `if`/`else` og `for`-løkker. Vi skriver valgene på flere linjer slik at de blir lettere å følge.

Åpne `index.html` i nettleseren. Når du lagrer endringer, laster du siden på nytt. I **Prøv selv** kan du i stedet redigere alle tre filene og velge **Kjør kode**.
:::

:::step {"id":"html","highlight":".kalkulator","caption":"HTML gir kalkulatoren en struktur og knapper som fungerer med tastatur."}
## 2. Bygg HTML-strukturen

Start med den komplette HTML-filen i kodepanelet. Dokumentet har `lang="nb"`, UTF-8 og en viewport-innstilling som gjør at mobilnettleseren bruker skjermens faktiske bredde.

Disse linjene kobler inn de to andre filene:

```html
<link rel="stylesheet" href="style.css">
<script src="script.js" defer></script>
```

`defer` gjør at skriptet venter til HTML-dokumentet er lest. Da finnes knappene når JavaScript leter etter dem. Filnavnene må stemme nøyaktig.

Inne i `main` ligger en topptekst, selve kalkulatoren og en kort bruksforklaring. Klassen `verksted` samler alt slik at ett temavalg kan endre fargene i hele komponenten. Seksjonen med `aria-label="Kalkulator"` gir kontrollene et forståelig navn for skjermlesere.

**Kontroller:** Før du legger inn CSS, skal du kunne se en overskrift, tallet `0` og alle tastene. Knappene regner ikke ennå.

:::example html
:::

:::step {"id":"display","example":false}
## 3. Skill displayet fra tastene

Displayet har to felt:

```html
<div class="display">
  <p id="regnestykke"></p>
  <output id="resultat" aria-label="Resultat" aria-live="polite" aria-atomic="true">0</output>
</div>
```

Avsnittet viser for eksempel `12 +` mens du skriver det neste tallet, og `12 + 7 =` når du er ferdig. `output` viser tallet du skriver eller svaret. `aria-live="polite"` ber skjermleseren lese endringer når det passer, og `aria-atomic="true"` gjør at hele verdien leses.

Vi bruker et resultatfelt fremfor et redigerbart tekstfelt. Da går all inntasting gjennom de samme reglene. Meldingsfeltet under displayet forklarer feil og grensen på 12 sifre.

Hver tast er et ekte `button`-element med `type="button"`. Knappen får dermed støtte for Tab, Enter og mellomrom uten at vi bygger det selv. Symboler som `⌫` og `÷` har norske navn med `aria-label`.
:::

:::step {"id":"data","example":false}
## 4. Gi knappene en oppgave med data-attributter

JavaScript må vite forskjellen på tallet `7`, regnearten gange og handlingen nullstill. Vi beskriver oppgaven med tre typer `data-`attributter:

```html
<button type="button" data-tall="7">7</button>
<button type="button" class="operator" data-operator="*" aria-label="Ganger" aria-pressed="false">×</button>
<button type="button" class="slett" data-handling="nullstill" aria-label="Nullstill">AC</button>
```

`data-tall` inneholder et siffer. `data-operator` inneholder `+`, `-`, `*` eller `/`. `data-handling` beskriver en annen oppgave, for eksempel `desimal` eller `beregn`.

Vi viser det kjente symbolet `×`, men lagrer `*` som regnetegn. JavaScript leser attributtene gjennom `knapp.dataset.tall`, `knapp.dataset.operator` og `knapp.dataset.handling`. Disse verdiene er tekst.

Klassen `operator` styrer utseendet. Attributtet `data-operator` styrer oppførselen. Du kan dermed endre knappens tekst eller farge uten å endre regnelogikken.
:::

:::step {"id":"css","highlight":".taster","caption":"Fire like kolonner og tydelige farger organiserer tastene."}
## 5. Lag rutenettet med CSS Grid

Kopier den komplette CSS-filen til `style.css`. Den viktigste regelen for plasseringen er:

```css
.taster {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
}
```

`repeat(4, 1fr)` lager fire like brede kolonner. `gap` gir samme mellomrom mellom alle tastene. Regelen `min-width: 0` på knappene lar dem krympe når plassen blir trang.

Knappene fyller rutenettet i rekkefølgen de står i HTML. De fire første blir øverste rad. Deretter følger radene med `7–9`, `4–6`, `1–3` og til slutt sletting, null, komma og likhetstegn.

`width: 100%` lar kortet fylle tilgjengelig bredde. `max-width: 410px` setter en øvre grense. `margin: 0 auto` sentrerer kortet. `box-sizing: border-box` gjør at padding og kantlinjer regnes med i bredden. Knappene er minst 56 piksler høye, og temaknappen minst 44 piksler.

Nederst i CSS-filen står `@media (max-width: 400px)`. Reglene inni blokken gjelder bare når nettleservinduet er høyst 400 piksler bredt. Da reduserer vi luft rundt innholdet og størrelsen på overskriften, så kalkulatoren får plass på mobil.

**Kontroller:** Gjør nettleservinduet smalt. Alle fire kolonnene skal fortsatt være synlige, og knappene skal ligge i samme rekkefølge.

:::example css
:::

:::step {"id":"depth","example":false}
## 6. Gi display og knapper dybde

Det nedsenkede displayet bruker en innvendig skygge:

```css
box-shadow: inset 3px 3px 9px var(--skygge);
```

Knappene har en skygge under seg og en svak lyskant øverst. Når en knapp trykkes ned, flyttes den tre piksler, mens skyggen blir mindre:

```css
.taster button:active {
  transform: translateY(3px);
  box-shadow: 0 1px 0 var(--skygge);
}
```

`border-radius` runder hjørnene. Regnetastene får oransje bakgrunn, AC får rød og `=` får grønn. Vi beholder også tekst og symboler, slik at fargen ikke er den eneste forklaringen på hva en knapp gjør.

`button:focus-visible` gir en tydelig ramme når du navigerer med tastatur. Med `prefers-reduced-motion` slår vi av overgangene for brukere som ønsker mindre bevegelse.

**Prøv selv:** Endre `border-radius` til `6px` for et strammere utseende, eller øk skyggen for mer dybde. Behold den synlige fokusmarkeringen.
:::

:::step {"id":"theme","example":false}
## 7. Valgfritt tillegg: mørkt og lyst tema

Du kan vente med dette steget til regningen fungerer. Kalkulatoren virker også med bare det mørke temaet.

På `.verksted` definerer vi farger med CSS-variabler som `--bakgrunn`, `--tast` og `--tekst`. Andre regler bruker dem gjennom `var(--tekst)` og tilsvarende uttrykk.

Selektoren `.verksted[data-tema="lys"]` gir variablene nye verdier. Resten av CSS-en er felles. Temaknappen bytter bare attributtet:

```js
function byttTema() {
  if (verksted.dataset.tema === 'mork') {
    verksted.dataset.tema = 'lys';
    temaknapp.setAttribute('aria-pressed', 'true');
  } else {
    verksted.dataset.tema = 'mork';
    temaknapp.setAttribute('aria-pressed', 'false');
  }
}

temaknapp.addEventListener('click', byttTema);
```

`if` sjekker om temaet er mørkt. Da bytter vi til lyst. `else` beskriver det motsatte byttet. `aria-pressed` forteller om valget «Lyst tema» er slått på. Vi gir `addEventListener` navnet `byttTema` uten parenteser, slik at funksjonen kjøres når knappen trykkes.

Temavalget varer til siden lastes på nytt. Du kan senere utvide med lagring, etter leksjonen om [lokal lagring](#/javascript/advanced/js-storage).
:::

:::step {"id":"state","example":false}
## 8. Bestem hva kalkulatoren må huske

Før du skriver regnelogikken, må du bestemme hvilke opplysninger som skal overleve mellom klikk. Vi bruker disse variablene:

```js
let inntasting = '0';
let lagretTall = null;
let operator = null;
let venterPaTall = false;
let historikk = '';
let harFeil = false;
```

| Variabel | Hva den husker |
| --- | --- |
| `inntasting` | Tallet på displayet, lagret som tekst. |
| `lagretTall` | Venstre tall i en ventende beregning. `null` betyr at vi ikke har et. |
| `operator` | Regnetegnet vi har valgt, eller `null`. |
| `venterPaTall` | Om neste siffer skal erstatte displayet. |
| `historikk` | Forklaringen over tallet, for eksempel `12 +`. |
| `harFeil` | Om displayet skal vise «Feil». |

Hvorfor er `inntasting` tekst? Når du skriver `1`, deretter `2`, vil du bygge `'12'`. Du vil også kunne vise `'0.'` før neste desimal er skrevet. Et tall alene bevarer ikke denne mellomtilstanden.

Vi bruker punktum internt fordi `Number('1.5')` forstår det. Funksjonen `visTall()` erstatter punktum med komma når teksten vises. `Number('1,5')` ville ikke gitt et gyldig tall.
:::

:::step {"id":"trace","example":false}
## 9. Følg et regnestykke gjennom variablene

Ta `12 + 7 =`. Tilstanden endres slik:

| Etter trykk på | `inntasting` | `lagretTall` | `operator` | `venterPaTall` |
| --- | --- | --- | --- | --- |
| AC | `'0'` | `null` | `null` | `false` |
| 1, så 2 | `'12'` | `null` | `null` | `false` |
| + | `'12'` | `12` | `'+'` | `true` |
| 7 | `'7'` | `12` | `'+'` | `false` |
| = | `'19'` | `null` | `null` | `true` |

Når du trykker `+`, blir `12` liggende på displayet mens kalkulatoren venter. Neste siffer skal derfor erstatte teksten, ellers ville `7` gjort displayet til `127`.

Etter `=` venter vi også på et nytt tall. Skriver du `4`, starter et nytt regnestykke med `4`. Velger du derimot `×`, skal du kunne regne videre med svaret `19`.

**Sjekk forståelsen:** Hvorfor starter `lagretTall` med `null`, og ikke `0`? Fordi `0` er et gyldig tall i et regnestykke. Vi trenger en egen verdi for «har ikke lagret noe tall ennå».
:::

:::step {"id":"input","example":false}
## 10. Skriv sifre og desimaler

`skrivSiffer(siffer)` gjør tre jobber: Den starter på nytt etter en feil, erstatter displayet når vi venter på et nytt tall, og legger ellers til sifferet på slutten.

Selve sammenføyningen ser slik ut:

```js
if (inntasting === '0') {
  inntasting = siffer;
} else if (inntasting === '-0') {
  inntasting = '-' + siffer;
} else {
  inntasting = inntasting + siffer;
}
```

Siden begge verdiene er tekst, gir `'1' + '2'` teksten `'12'`. Særtilfellet `'0'` hindrer at displayet fylles med innledende nuller. `'-0'` gjør at du kan trykke `±` før du skriver et negativt tall.

Vi teller sifrene i to enkle steg:

```js
let sifre = inntasting.replace('-', '');
sifre = sifre.replace('.', '');
```

`replace` lager en tekst der minustegnet eller punktumet er fjernet. Den opprinnelige `inntasting` endres ikke. `sifre.length` forteller hvor mange sifre som er igjen. Ved 12 sifre viser vi en melding og avviser neste siffer. Vi trenger bare å fjerne ett minus og ett punktum, siden inntastingen aldri inneholder flere av disse tegnene.

`skrivDesimal()` legger bare til punktum hvis `inntasting.includes('.')` er usann. Dermed kan brukeren ikke skrive `1.2.3`. Et komma som første tast gir `0,`, og komma etter et ferdig svar starter også et nytt tall.

Svært små eller store svar kan vises på formen `1e-12`, som betyr én billiondel. Slike verdier kan brukes videre i beregninger, men redigeres ikke siffer for siffer: neste siffer eller komma starter et nytt tall.
:::

:::step {"id":"arithmetic","example":false}
## 11. Skriv én funksjon for de fire regneartene

Regnefunksjonen trenger bare to tall og et regnetegn:

```js
function regnUt(venstre, tegn, hoyre) {
  if (tegn === '+') {
    return venstre + hoyre;
  } else if (tegn === '-') {
    return venstre - hoyre;
  } else if (tegn === '*') {
    return venstre * hoyre;
  } else if (tegn === '/' && hoyre !== 0) {
    return venstre / hoyre;
  } else {
    return NaN;
  }
}
```

`return` sender svaret tilbake til den som kalte funksjonen. `&&` betyr at begge betingelsene må være sanne: Tegnet må være divisjon, og tallet til høyre må være forskjellig fra null.

Et ugyldig tilfelle gir `NaN`, som betyr «Not a Number». Vi kontrollerer resultatet før vi viser det. Utregningen bruker vanlige operatorer direkte. Vi trenger ikke `eval()` eller kode som tolker brukerens tekst som et JavaScript-program.

**Prøv i nettleserens konsoll på din lokale side:** `regnUt(12, '+', 7)` skal gi `19`. `regnUt(8, '/', 0)` skal gi `NaN`. I kursets isolerte forhåndsvisning trenger du ikke bruke konsollen; test med tastene i stedet.
:::

:::step {"id":"operations","example":false}
## 12. Koble regnetegn og likhetstegn til tilstanden

`velgOperator(nesteOperator)` leser displayet med `Number(inntasting)`. Hvis vi allerede har en regneart og har skrevet et nytt tall, regner vi ut mellomresultatet først. Deretter lagrer vi tallet, velger neste regneart og setter `venterPaTall` til `true`.

Det gir to nyttige egenskaper:

- `8 + × 2 =` gir `16`. Siden vi fortsatt venter på et tall når `×` trykkes, bytter vi bare regneart.
- `8 + 2 × 3 =` gir `30`. Trykket på `×` regner først ut `8 + 2`, før kalkulatoren venter på `3`.

`beregn()` skal bare regne når vi har både en regneart og et nytt tall. Derfor starter funksjonen med:

```js
if (harFeil || operator === null || venterPaTall) {
  return;
}
```

`||` betyr «eller». Treffer én av betingelsene, avslutter funksjonen. `8 + =` gjør dermed ingenting mens vi venter på det andre tallet.

Selve utregningen er delt i små steg:

```js
const svar = regnUt(lagretTall, operator, hoyre);
const erGyldig = lagreResultat(svar);
if (!erGyldig) {
  return;
}
```

Først regner vi ut. Deretter kontrollerer og lagrer vi svaret. `lagreResultat()` returnerer `true` når tallet kan brukes og `false` ved feil. `!erGyldig` betyr «svaret er ikke gyldig». Da stopper vi før vi oppdaterer resten av regnestykket.

Ved et gyldig regnestykke bygger vi historikkteksten, regner ut og fjerner den ventende regnearten. `venterPaTall = true` gjør oss klare for neste regnestykke. `oppdaterDisplay()` oppdaterer både teksten og `aria-pressed` på regnetastene, slik at valgt regneart blir synlig.
:::

:::step {"id":"editing","example":false}
## 13. Legg til AC, sletting, fortegn og prosent

Disse handlingene trenger egne regler, selv om knappene er små.

**AC** kaller `nullstill()`, som setter alle seks variablene tilbake til start og tømmer meldingsfeltet. Å bare skrive `0` på displayet ville latt et gammelt regnestykke bli liggende i minnet.

**Slett** bruker `inntasting.slice(0, -1)` for å fjerne siste tegn. En tom tekst eller et enslig minus blir erstattet med `'0'`. Vi sletter bare i pågående inntasting. Et ferdig svar eller tallet som vises mens vi venter på neste operand, blir stående. Etter en feil nullstiller slettetasten.

**±** fjerner et innledende minus hvis det finnes, og legger til minus ellers. Når en regneart venter på neste tall, starter knappen med `'-0'`. Du kan dermed trykke `8 × ± 2 =` og få `−16`. Fortegnsknappen er også måten du skriver negative tall på; minustasten velger regnearten subtraksjon.

**%** deler det aktuelle tallet på `100`. `25 %` gir `0,25`. Dette er en enkel, tydelig regel, og ingen automatisk rabattberegning. Vil du finne 20 prosent av 200, trykker du `200 × 20 % =` og får `40`. For en rabatt på 20 prosent regner du deretter `200 − 40`.

Prosentknappen venter til du har skrevet det andre tallet dersom en regneart allerede er valgt. Da endrer ikke `200 × %` det lagrede tallet ved et uhell.
:::

:::step {"id":"errors","example":false}
## 14. Håndter feil og avrunding

`lagreResultat(tall)` kontrollerer alle beregnede svar med `Number.isFinite(tall)`. Den godtar bare endelige tall, og avviser både `NaN` og uendelig. Ved feil nullstiller vi regnetilstanden, viser «Feil» i displayet og skriver en forklaring i meldingsfeltet. Brukeren kan starte på nytt med et siffer eller AC.

JavaScript bruker binære flyttall. Derfor gir `0.1 + 0.2` vanligvis `0.30000000000000004`. For dette øvingsprosjektet runder vi til 12 gjeldende sifre:

```js
const avrundet = tall.toPrecision(12);
const tallUtenEkstraNuller = Number(avrundet);
inntasting = String(tallUtenEkstraNuller);
```

Les én linje om gangen: `toPrecision(12)` gir en tekst med 12 gjeldende sifre. `Number(...)` gjør teksten til et tall uten de overflødige nullene. `String(...)` gjør tallet til tekst igjen, klar for displayet. Dermed vises eksempelet som `0,3`.

Dette er en avrundingsregel for en vanlig øvingskalkulator. Den gir ikke eksakt desimalregning, og svært små tall kan avrundes bort når de legges til et mye større tall.

**Kontroller:** `9 ÷ 0 =` skal gi en forståelig feil. Skriver du deretter `5 + 2 =`, skal svaret bli `7` uten at den gamle divisjonen følger med.
:::

:::step {"id":"events","example":false}
## 15. Registrer klikk og legg til tastatur

`querySelectorAll('.taster button')` finner alle kalkulatortastene. Vi legger en klikklytter på hver av dem med en vanlig `for`-løkke:

```js
for (let i = 0; i < knapper.length; i = i + 1) {
  knapper[i].addEventListener('click', handterKlikk);
}
```

`i` starter på null, som er plassen til den første knappen. `knapper.length` er antallet knapper, og `i = i + 1` flytter oss til den neste. Alle knappene bruker samme navngitte funksjon, `handterKlikk`.

Nettleseren sender et hendelsesobjekt til funksjonen. Vi kaller det `event`. `event.currentTarget` er knappen som lytteren er festet til. Vi leser oppgaven fra `data-`attributtene:

```js
function handterKlikk(event) {
  // currentTarget er knappen som denne lytteren er festet til.
  const knapp = event.currentTarget;
  if (knapp.dataset.tall !== undefined) {
    handterHandling('tall', knapp.dataset.tall);
  } else if (knapp.dataset.operator !== undefined) {
    handterHandling('operator', knapp.dataset.operator);
  } else {
    handterHandling(knapp.dataset.handling);
  }
}
```

`undefined` betyr her at attributtet mangler. En talltast har `data-tall`, en regnetast har `data-operator`, og de øvrige tastene har `data-handling`.

`handterHandling()` bruker `if`/`else` for å velge riktig funksjon og kaller `oppdaterDisplay()` til slutt. Da trenger ikke alle hjelpefunksjonene egne regler for å skrive til siden. Displayet følger alltid verdiene i variablene.

**Stopp og test:** Klikk deg gjennom `12 + 7 =`, sletting og AC før du går videre. Følg flyten fra `handterKlikk()` til `handterHandling()`, videre til regnefunksjonen og til slutt `oppdaterDisplay()`.

### Valgfritt tillegg: egne tastatursnarveier

Kalkulatoren fungerer med mus, og knappene kan allerede brukes med Tab og Enter. Du kan derfor vente med funksjonen `handterTastatur()` og linjen `document.addEventListener('keydown', handterTastatur);` til resten virker.

Tastaturlytteren oversetter tastene til de samme handlingene:

| Tast | Handling |
| --- | --- |
| `0–9` | Skriv siffer. |
| `+`, `-`, `*`, `/` | Velg regneart. |
| `,` eller `.` | Skriv desimalkomma. |
| `Enter` eller `=` | Beregn. |
| `Backspace` | Slett siste tegn i inntastingen. |
| `Escape` eller `Delete` | Nullstill. |
| `%` | Del det aktuelle tallet på 100. |

`event.key` forteller hvilken tast som ble trykket. Vi bruker `includes()` til å se om ett enkelt tegn finnes i teksten `'0123456789'`. Deretter sjekker vi regnetegn og andre taster med `if`/`else`, på samme måte som for klikk.

`event.preventDefault()` brukes bare når vi har gjenkjent en kalkulatortast. Den hindrer at nettleseren samtidig utfører sin vanlige handling for tasten. Snarveier med Ctrl, Cmd og Alt får passere. Skriving i tekstfelt ignoreres også. `event.isComposing` betyr at nettleseren holder på å sette sammen tekst med en inndatametode; slike tastetrykk lar vi også passere.

Når en knapp har fokus, lar vi Enter aktivere akkurat den knappen på vanlig måte. Dette hindrer at ett Enter-trykk både aktiverer knappen og regner ut. Klikk på displayet hvis du vil bruke Enter som likhetstegn etter å ha klikket på talltastene. Tab og mellomrom virker som normalt.
:::

:::step {"id":"javascript","caption":"Den komplette JavaScript-filen samler inntasting, regning og visning."}
## 16. Sett sammen JavaScript-filen

Nå kan du kopiere hele JavaScript-filen fra kodepanelet til `script.js`. Les den ovenfra og ned:

1. `querySelector` finner HTML-elementene, og variablene får startverdier.
2. Hjelpefunksjonene styrer visning, inntasting, regning og redigering.
3. `handterHandling()` kobler et handlingsnavn til riktig funksjon.
4. Hendelseslytterne oversetter klikk, tastetrykk og temavalg til handlinger.
5. Det siste kallet til `oppdaterDisplay()` viser starttilstanden.

Skriv gjerne én funksjon om gangen fra den komplette filen. Hold navnene like dem som brukes i HTML og resten av skriptet. Det er først når både funksjonene og klikklytterne er på plass at talltastene virker. Du kan vente med de to delene som er kommentert «Valgfritt tillegg»: tastatursnarveier og temabytte. De øvrige knappene virker uten dem.

Funksjonene er definert før hendelsene trenger dem. De kjører først når noen kaller dem. En funksjon som `regnUt()` regner med verdier og returnerer svaret; `oppdaterDisplay()` er funksjonen som skriver regnetilstanden til HTML.

**Hvis noe ikke virker:** Kontroller at `script.js` ligger ved siden av HTML-filen, og at `defer` står på skripttaggen. Se etter skrivefeil i `id`, klasser og `data-`attributter. En feil som sier at noe er `null`, betyr ofte at `querySelector` ikke fant elementet du ba om. Åpne nettleserens konsoll for å se feilmeldinger.

:::example js
:::

:::step {"id":"test","example":false}
## 17. Test mer enn ett riktig svar

Trykk AC før hver rad. Test først ved å klikke, og deretter med tastaturet der det passer.

| Prøv dette | Forventet resultat |
| --- | --- |
| `12 + 7 =` | `19` |
| `9 − 12 =` | `−3` |
| `6 × 7 =` | `42` |
| `8 ÷ 2 =` | `4` |
| `0,1 + 0,2 =` | `0,3` |
| `, 5 + , 5 =` | `1` |
| `1 , , 2` | `1,2`, bare ett komma |
| `0 0 5` | `5`, uten innledende nuller |
| `1 2 3`, så slett | `12` |
| `8 + × 2 =` | `16`, siste regneart gjelder |
| `2 + 3 × 4 =` | `20`, fortløpende regning |
| `8 × ± 2 =` | `−16` |
| `200 × 20 % =` | `40` |
| `9 ÷ 0 =` | «Feil» og en forklaring |
| Skriv `5` etter feilen | Ny inntasting med `5` |
| `2 + 3 =`, så `4` | `4`, starten på et nytt regnestykke |
| `2 + 3 = × 4 =` | `20`, regner videre med svaret |

Test også at AC fjerner en ventende regneart, at et ekstra trykk på `=` ikke gjør noe, og at det trettende sifferet avvises med en melding.

Gå gjennom alle knappene med Tab. Fokusrammen skal alltid være synlig, og Enter eller mellomrom skal aktivere den fokuserte knappen én gang. Bytt tema og gjenta. Test på en mobil eller med et nettleservindu på 320 piksler: Display, meldinger og taster skal holde seg innenfor kortet.
:::

:::step {"id":"extend","example":false}
## 18. Bygg videre på kalkulatoren

Start med en endring du kan kontrollere:

- **Personlig design:** Endre CSS-variablene og avrundingen på knappene. Kontroller kontrast og fokus i begge temaene.
- **Regnehistorikk:** Legg ferdige regnestykker i et array og vis de fem siste i en liste. Bruk `textContent` når du viser teksten.
- **Flere regnearter:** Legg til kvadratrot som en egen handling. Bestem på forhånd hva som skal skje med negative tall.
- **Gjenta med likhetstegnet:** Lagre siste regneart og høyre tall separat, slik at `2 + 3 = =` kan gi `8`. Utvid testtabellen med den nye regelen.

Parenteser og vanlig matematisk regnerekkefølge krever en annen modell. Da må du lagre hele uttrykket og tolke tall, regnetegn og parenteser i riktig rekkefølge. Det er et eget videreprosjekt.

Du har nå laget hele flyten fra et knappetrykk til et ferdig svar: HTML gir kontrollene navn og struktur, CSS gjør dem tydelige å bruke, og JavaScript holder rede på beregningen mellom hvert trykk.
:::
