// ---- Hjelpekode: en forenklet «skjermleser» ----
// Den leser rolle, navn og tilstand omtrent slik en ekte skjermleser gjør.
function navnPa(el) {
  if (el.getAttribute("aria-label")) return el.getAttribute("aria-label");
  if (el.labels && el.labels.length) return el.labels[0].textContent.trim();
  if (el.alt !== undefined && el.tagName === "IMG") return el.alt;
  return el.textContent.trim();
}
function rolle(el) {
  const roller = { BUTTON: "knapp", A: "lenke", INPUT: "redigeringsfelt", IMG: "bilde", H1: "overskrift nivå 1", H2: "overskrift nivå 2", NAV: "navigasjon" };
  return el.getAttribute("role") || roller[el.tagName] || "gruppe";
}
function lesOpp(el) {
  let tekst = navnPa(el) + ", " + rolle(el);
  if (el.hasAttribute("aria-expanded")) tekst += el.getAttribute("aria-expanded") === "true" ? ", utvidet" : ", skjult";
  if (el.hasAttribute("aria-pressed")) tekst += el.getAttribute("aria-pressed") === "true" ? ", trykket" : ", ikke trykket";
  const beskrivelse = el.getAttribute("aria-describedby");
  if (beskrivelse) tekst += ". " + document.getElementById(beskrivelse)?.textContent.trim();
  if (el.required) tekst += ", påkrevd";
  if (el.getAttribute("aria-invalid") === "true") tekst += ", ugyldig";
  return tekst;
}
// ---- Slutt på hjelpekoden ----

const opplest = document.querySelector("#opplest");
const spill = document.querySelector("#spill");
const mer = document.querySelector("#mer");

spill.addEventListener("click", () => {
  const spiller = spill.getAttribute("aria-pressed") === "true";
  spill.setAttribute("aria-pressed", String(!spiller));
  spill.textContent = spiller ? "▶" : "⏸";
  opplest.textContent = lesOpp(spill);
});

mer.addEventListener("click", () => {
  const apen = mer.getAttribute("aria-expanded") === "true";
  mer.setAttribute("aria-expanded", String(!apen));
  document.querySelector("#mer-meny").hidden = apen;
  opplest.textContent = lesOpp(mer);
});

for (const knapp of document.querySelectorAll("button")) {
  knapp.addEventListener("focus", () => opplest.textContent = lesOpp(knapp));
}
