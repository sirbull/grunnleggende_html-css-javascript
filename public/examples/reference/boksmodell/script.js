// Skyveknappene endrer CSS-en på boksen, så du ser hvordan hver del påvirker størrelsen.
const boks = document.querySelector("#boks");

function oppdater() {
  for (const navn of ["margin", "border", "padding"]) {
    const verdi = document.querySelector("#" + navn).value + "px";
    document.querySelector("#" + navn + "-v").textContent = verdi;
    if (navn === "border") boks.style.borderWidth = verdi;
    else boks.style[navn] = verdi;
  }
  boks.style.boxSizing = document.querySelector("#sizing").checked ? "border-box" : "content-box";
  document.querySelector("#bredde").textContent = boks.offsetWidth + "px";
}

for (const felt of document.querySelectorAll("input")) felt.addEventListener("input", oppdater);
oppdater();
