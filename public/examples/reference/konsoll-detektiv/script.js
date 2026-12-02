const varer = [
  { navn: "Brød", pris: "35" },   // Hm … pris er tekst?
  { navn: "Melk", pris: 22 },
  { navn: "Ost", pris: 89 },
];

document.querySelector("#regn").addEventListener("click", () => {
  console.log("Starter utregning");
  let sum = 0;
  for (const vare of varer) {
    sum = sum + vare.pris;
    console.log(vare.navn, vare.pris, typeof vare.pris, "→ sum er nå", sum);
  }
  console.log("Ferdig. Sum:", sum);
  document.querySelector("#sum").textContent = sum;
  // Løsning: bruk Number(vare.pris), eller rett "35" til 35 i listen.
});
