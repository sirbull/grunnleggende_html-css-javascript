// const: verdier som ikke skal byttes ut
const lagnavn = "De kloke uglene";
const poengPerSvar = 10;

// let: verdier som skal endre seg
let poeng = 0;

document.querySelector("#lag").textContent = lagnavn;

document.querySelector("#riktig").addEventListener("click", () => {
  poeng = poeng + poengPerSvar;
  document.querySelector("#poeng").textContent = poeng;
});

document.querySelector("#nullstill").addEventListener("click", () => {
  poeng = 0;
  document.querySelector("#poeng").textContent = poeng;
});

// Prøv å fjerne // foran linjen under. Da får du en feil i konsollen.
// poengPerSvar = 20;
