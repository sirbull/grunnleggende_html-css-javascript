const knapp = document.querySelector("#tema");

knapp.addEventListener("click", () => {
  // toggle legger til klassen hvis den mangler, og fjerner den hvis den finnes
  const erMork = document.body.classList.toggle("mork");
  knapp.textContent = erMork ? "☀️ Lys modus" : "🌙 Mørk modus";
  knapp.setAttribute("aria-pressed", String(erMork));
});

const avsnitt = document.querySelector(".avsnitt");
avsnitt.addEventListener("click", () => {
  if (avsnitt.classList.contains("valgt")) {
    avsnitt.classList.remove("valgt");
  } else {
    avsnitt.classList.add("valgt");
  }
});
