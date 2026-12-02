// Viser hva en skjermleser leser opp for hvert bilde.
document.querySelector("#vis-alt").addEventListener("click", () => {
  const liste = document.querySelector("#alt-liste");
  liste.textContent = "";
  for (const bilde of document.querySelectorAll("img")) {
    const punkt = document.createElement("li");
    punkt.textContent = bilde.alt || "(mangler alt-tekst!)";
    liste.append(punkt);
  }
});
