// Nettleseren sjekker required, type="email" og min/max før submit skjer.
// Når alt er gyldig, viser vi en melding i stedet for å sende skjemaet.
document.querySelector("#skjema").addEventListener("submit", event => {
  event.preventDefault();
  const navn = document.querySelector("#navn").value;
  document.querySelector("#melding").textContent = navn + " er påmeldt. Takk!";
});
