const liste = document.querySelector("#liste");

function oppdaterTom() {
  document.querySelector("#tom").hidden = liste.children.length > 0;
}

document.querySelector("#skjema").addEventListener("submit", event => {
  event.preventDefault();
  const felt = document.querySelector("#ny");

  // 1. Lag nye elementer
  const punkt = document.createElement("li");
  const tekst = document.createElement("span");
  tekst.textContent = felt.value;
  const slett = document.createElement("button");
  slett.type = "button";
  slett.textContent = "✕";
  slett.setAttribute("aria-label", "Slett " + felt.value);

  // 2. Fjern punktet når man trykker på ✕
  slett.addEventListener("click", () => {
    punkt.remove();
    oppdaterTom();
  });

  // 3. Sett dem inn på siden
  punkt.append(tekst, slett);
  liste.append(punkt);

  felt.value = "";
  oppdaterTom();
});
oppdaterTom();
