// Global: synlig i hele filen
let totaltAntall = 0;

function skriv(tekst) {
  const li = document.createElement("li");
  li.textContent = tekst;
  document.querySelector("#logg").append(li);
}

document.querySelector("#klikk").addEventListener("click", () => {
  // Lokal: lages på nytt ved hvert klikk og forsvinner etterpå
  let iDetteKlikket = 0;
  iDetteKlikket++;
  totaltAntall++;

  if (totaltAntall % 2 === 0) {
    // Blokk: finnes bare inni disse klammene
    const partall = "partall!";
    skriv("Klikk " + totaltAntall + " er " + partall);
  }

  skriv("totaltAntall = " + totaltAntall + ", iDetteKlikket = " + iDetteKlikket);
  // console.log(partall);  // Fjern // og se feilen: partall is not defined
});
