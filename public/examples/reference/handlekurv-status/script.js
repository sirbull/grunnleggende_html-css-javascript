let antall = 0;
for (const knapp of document.querySelectorAll("[data-vare]")) {
  knapp.addEventListener("click", () => {
    antall++;
    document.querySelector("#antall").textContent = antall;
    // Fokus blir på knappen, men meldingen leses likevel opp
    document.querySelector("#melding").textContent =
      knapp.dataset.vare + " er lagt i kurven. Du har " + antall + " varer.";
  });
}
