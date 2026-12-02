// Hver nedtrekksliste endrer én flex-egenskap på beholderen.
const beholder = document.querySelector("#beholder");
const valg = document.querySelectorAll("[data-egenskap]");

function oppdater() {
  let kode = ".beholder {\n  display: flex;\n";
  for (const select of valg) {
    beholder.style[select.dataset.egenskap] = select.value;
    const cssNavn = select.parentElement.firstChild.textContent.trim();
    kode += "  " + cssNavn + ": " + select.value + ";\n";
  }
  document.querySelector("#kode").textContent = kode + "}";
}

for (const select of valg) select.addEventListener("change", oppdater);
oppdater();
