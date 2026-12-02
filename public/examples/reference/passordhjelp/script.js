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

const passord = document.querySelector("#passord");
const vis = () => document.querySelector("#opplest").textContent = lesOpp(passord);
passord.addEventListener("focus", vis);
vis();

document.querySelector("#skjema").addEventListener("submit", event => {
  event.preventDefault();
  const ok = passord.value.length >= 8 && /[0-9]/.test(passord.value);
  document.querySelector("#feil").textContent = ok ? "" : "Passordet oppfyller ikke kravene.";
  passord.setAttribute("aria-invalid", String(!ok));
  if (!ok) passord.focus();
  vis();
});
