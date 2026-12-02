// querySelector: det FØRSTE elementet som passer
const forsteElev = document.querySelector(".elev");
console.log("Første elev:", forsteElev.textContent);

// querySelectorAll: ALLE elementer som passer (en liste)
const fravaer = document.querySelectorAll(".fravaer");
console.log("Antall med fravær:", fravaer.length);

document.querySelector("#finn").addEventListener("click", () => {
  for (const gammel of document.querySelectorAll(".markert")) gammel.classList.remove("markert");
  const velger = document.querySelector("#velger").value;
  try {
    const treff = document.querySelectorAll(velger);
    for (const element of treff) element.classList.add("markert");
    document.querySelector("#svar").textContent = treff.length + " treff for «" + velger + "»";
  } catch {
    document.querySelector("#svar").textContent = "Det er ikke en gyldig CSS-velger.";
  }
});
