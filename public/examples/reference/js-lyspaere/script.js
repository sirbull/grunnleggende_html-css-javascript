// 1. Finn elementene på siden
const paere = document.querySelector("#paere");
const bryter = document.querySelector("#bryter");
const teller = document.querySelector("#teller");
let antall = 0;

// 2. Lytt etter et klikk
bryter.addEventListener("click", () => {
  // 3. Endre siden
  paere.classList.toggle("pa");
  antall = antall + 1;
  bryter.textContent = paere.classList.contains("pa") ? "Skru av" : "Skru på";
  teller.textContent = "Du har trykket " + antall + " ganger.";
});
