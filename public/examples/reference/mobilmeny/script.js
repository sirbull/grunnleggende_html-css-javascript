const knapp = document.querySelector("#meny-knapp");
const meny = document.querySelector("#meny");

knapp.addEventListener("click", () => {
  const apen = knapp.getAttribute("aria-expanded") === "true";
  knapp.setAttribute("aria-expanded", String(!apen));
  meny.hidden = apen;
});

// Escape lukker menyen og sender fokus tilbake til knappen
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && !meny.hidden) {
    meny.hidden = true;
    knapp.setAttribute("aria-expanded", "false");
    knapp.focus();
  }
});
