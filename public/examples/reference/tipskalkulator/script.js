// En vanlig funksjon med to parametere som returnerer et svar
function beregnTips(belop, prosent) {
  return belop * prosent / 100;
}

// En pilfunksjon (arrow function) – kortere skrivemåte
const delPa = (sum, antall) => sum / antall;

// En funksjon uten return – den gjør noe i stedet for å gi et svar
function visSvar(tekst) {
  document.querySelector("#svar").textContent = tekst;
}

function oppdater() {
  const belop = Number(document.querySelector("#belop").value);
  const prosent = Number(document.querySelector("#tips").value);
  const personer = Number(document.querySelector("#personer").value);

  const tips = beregnTips(belop, prosent);
  const hver = delPa(belop + tips, personer);
  visSvar(hver.toFixed(2) + " kr");
}

for (const felt of document.querySelectorAll("input")) felt.addEventListener("input", oppdater);
oppdater();
