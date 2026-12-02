for (const knapp of document.querySelectorAll("[data-tema]")) {
  knapp.addEventListener("click", () => {
    document.body.className = knapp.dataset.tema;
  });
}
