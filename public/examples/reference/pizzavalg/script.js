// Viser nøyaktig hva skjemaet ville sendt: name = value for hvert valgt felt.
document.querySelector("#pizza").addEventListener("submit", event => {
  event.preventDefault();
  let tekst = "";
  for (const [navn, verdi] of new FormData(event.target)) {
    tekst += navn + " = " + verdi + "\n";
  }
  document.querySelector("#resultat").textContent = tekst;
});
