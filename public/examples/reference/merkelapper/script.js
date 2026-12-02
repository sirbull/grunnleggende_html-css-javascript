const knapp = document.querySelector(".meny-knapp");
const meny = document.querySelector(".meny");
knapp.addEventListener("click", () => {
  meny.hidden = !meny.hidden;
  knapp.setAttribute("aria-expanded", String(!meny.hidden));
});
