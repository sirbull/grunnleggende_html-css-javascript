// Knappen merker hvert semantiske område med navnet sitt.
const omrader = document.querySelectorAll("header, nav, main, article, section, aside, footer");
for (const omrade of omrader) {
  omrade.dataset.navn = "<" + omrade.tagName.toLowerCase() + ">";
}

document.querySelector("#vis-omrader").addEventListener("click", () => {
  document.body.classList.toggle("vis");
});
