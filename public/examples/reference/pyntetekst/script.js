// Klikk på et gjøremål for å krysse av. CSS bytter ikonet med ::before.
for (const punkt of document.querySelectorAll(".huskeliste li")) {
  punkt.addEventListener("click", () => punkt.classList.toggle("ferdig"));
}
