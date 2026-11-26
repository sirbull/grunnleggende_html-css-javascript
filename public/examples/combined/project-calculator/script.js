const verksted = document.querySelector('.verksted');
const resultat = document.querySelector('#resultat');
const regnestykke = document.querySelector('#regnestykke');
const melding = document.querySelector('#melding');
const knapper = document.querySelectorAll('.taster button');
const operatorKnapper = document.querySelectorAll('[data-operator]');
const temaknapp = document.querySelector('.temaknapp');

// Tekst mens vi skriver, tall når vi regner.
let inntasting = '0';
let lagretTall = null;
let operator = null;
let venterPaTall = false;
let historikk = '';
let harFeil = false;

function visTall(tekst) {
  return String(tekst).replace('.', ',');
}

function visOperator(tegn) {
  if (tegn === '*') {
    return '×';
  } else if (tegn === '/') {
    return '÷';
  } else if (tegn === '-') {
    return '−';
  } else {
    return '+';
  }
}

function oppdaterDisplay() {
  if (harFeil) {
    resultat.textContent = 'Feil';
  } else {
    resultat.textContent = visTall(inntasting);
  }
  regnestykke.textContent = historikk;

  for (let i = 0; i < operatorKnapper.length; i = i + 1) {
    const knapp = operatorKnapper[i];
    if (knapp.dataset.operator === operator) {
      knapp.setAttribute('aria-pressed', 'true');
    } else {
      knapp.setAttribute('aria-pressed', 'false');
    }
  }
}

function nullstill() {
  inntasting = '0';
  lagretTall = null;
  operator = null;
  venterPaTall = false;
  historikk = '';
  harFeil = false;
  melding.textContent = '';
}

function skrivSiffer(siffer) {
  if (harFeil) {
    nullstill();
  }
  // Et ferdig svar skal erstattes når brukeren skriver et nytt tall.
  if (venterPaTall || inntasting.includes('e')) {
    inntasting = '0';
    venterPaTall = false;
    if (operator === null) {
      historikk = '';
    }
  }

  // Tell sifrene uten å ta med minus eller desimalpunktum.
  let sifre = inntasting.replace('-', '');
  sifre = sifre.replace('.', '');
  if (sifre.length >= 12) {
    melding.textContent = 'Du kan skrive inntil 12 sifre.';
    return;
  }

  if (inntasting === '0') {
    inntasting = siffer;
  } else if (inntasting === '-0') {
    inntasting = '-' + siffer;
  } else {
    inntasting = inntasting + siffer;
  }
}

function skrivDesimal() {
  if (harFeil) {
    nullstill();
  }
  if (venterPaTall || inntasting.includes('e')) {
    inntasting = '0';
    venterPaTall = false;
    if (operator === null) {
      historikk = '';
    }
  }
  if (!inntasting.includes('.')) {
    inntasting = inntasting + '.';
  }
}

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

function lagreResultat(tall) {
  if (!Number.isFinite(tall)) {
    nullstill();
    harFeil = true;
    melding.textContent = 'Kan ikke dele på null eller vise et så stort tall. Prøv et nytt tall.';
    return false;
  }

  // Avrund for eksempel 0.30000000000000004 til 0.3.
  const avrundet = tall.toPrecision(12);
  const tallUtenEkstraNuller = Number(avrundet);
  inntasting = String(tallUtenEkstraNuller);
  return true;
}

function velgOperator(nesteOperator) {
  if (harFeil) {
    return;
  }
  const tall = Number(inntasting);
  if (operator !== null && !venterPaTall) {
    const svar = regnUt(lagretTall, operator, tall);
    const erGyldig = lagreResultat(svar);
    if (!erGyldig) {
      return;
    }
  }
  lagretTall = Number(inntasting);
  operator = nesteOperator;
  venterPaTall = true;
  historikk = visTall(inntasting) + ' ' + visOperator(operator);
}

function beregn() {
  // Vent på høyre tall. Et ekstra trykk på = gjør ingenting.
  if (harFeil || operator === null || venterPaTall) {
    return;
  }
  const hoyre = Number(inntasting);
  const tekst = visTall(lagretTall) + ' ' + visOperator(operator) + ' ' + visTall(inntasting) + ' =';
  const svar = regnUt(lagretTall, operator, hoyre);
  const erGyldig = lagreResultat(svar);
  if (!erGyldig) {
    return;
  }
  historikk = tekst;
  lagretTall = null;
  operator = null;
  venterPaTall = true;
}

function slettSiffer() {
  if (harFeil) {
    nullstill();
    return;
  }
  // Ferdige svar og ventende operasjoner redigeres ikke med Backspace.
  if (venterPaTall || inntasting.includes('e')) {
    return;
  }
  inntasting = inntasting.slice(0, -1);
  if (inntasting === '' || inntasting === '-') {
    inntasting = '0';
  }
}

function byttFortegn() {
  if (harFeil) {
    return;
  }
  if (venterPaTall && operator !== null) {
    inntasting = '-0';
    venterPaTall = false;
    return;
  }
  if (venterPaTall) {
    historikk = '';
  }
  if (inntasting.startsWith('-')) {
    inntasting = inntasting.slice(1);
  } else {
    inntasting = '-' + inntasting;
  }
  venterPaTall = false;
}

function prosent() {
  if (harFeil || (venterPaTall && operator !== null)) {
    return;
  }
  const tall = Number(inntasting);
  const svar = tall / 100;
  const erGyldig = lagreResultat(svar);
  if (erGyldig) {
    if (operator === null) {
      historikk = '';
    }
    venterPaTall = false;
  }
}

// Klikk og tastatur bruker de samme funksjonene.
function handterHandling(handling, verdi) {
  if (!harFeil) {
    melding.textContent = '';
  }
  if (handling === 'tall') {
    skrivSiffer(verdi);
  } else if (handling === 'operator') {
    velgOperator(verdi);
  } else if (handling === 'desimal') {
    skrivDesimal();
  } else if (handling === 'beregn') {
    beregn();
  } else if (handling === 'nullstill') {
    nullstill();
  } else if (handling === 'slett') {
    slettSiffer();
  } else if (handling === 'fortegn') {
    byttFortegn();
  } else if (handling === 'prosent') {
    prosent();
  }
  oppdaterDisplay();
}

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

for (let i = 0; i < knapper.length; i = i + 1) {
  knapper[i].addEventListener('click', handterKlikk);
}

// Valgfritt tillegg: oversett tastetrykk til kalkulatorhandlinger.
function handterTastatur(event) {
  if (event.ctrlKey || event.metaKey || event.altKey || event.isComposing) {
    return;
  }
  if (event.target.matches('input, textarea, select, [contenteditable="true"]')) {
    return;
  }
  // Enter aktiverer den fokuserte knappen på vanlig måte.
  if (event.key === 'Enter' && event.target.tagName === 'BUTTON') {
    return;
  }

  const tast = event.key;
  let handling;
  let verdi;
  if (tast.length === 1 && '0123456789'.includes(tast)) {
    handling = 'tall';
    verdi = tast;
  } else if (tast === '+' || tast === '-' || tast === '*' || tast === '/') {
    handling = 'operator';
    verdi = tast;
  } else if (tast === ',' || tast === '.') {
    handling = 'desimal';
  } else if (tast === 'Enter' || tast === '=') {
    handling = 'beregn';
  } else if (tast === 'Backspace') {
    handling = 'slett';
  } else if (tast === 'Escape' || tast === 'Delete') {
    handling = 'nullstill';
  } else if (tast === '%') {
    handling = 'prosent';
  } else {
    return;
  }
  event.preventDefault();
  handterHandling(handling, verdi);
}

document.addEventListener('keydown', handterTastatur);

// Valgfritt tillegg: bytt fargene uten å endre regnestykket.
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

oppdaterDisplay();
