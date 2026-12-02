// Et objekt samler informasjon om én ting med navngitte egenskaper.
const kontakt = {
  navn: "Ola Nordmann",
  alder: 34,
  by: "Oslo",
  hobbyer: ["fiske", "sjakk"],
};

function vis() {
  document.querySelector("#k-navn").textContent = kontakt.navn;
  document.querySelector("#k-info").textContent = kontakt.alder + " år, bor i " + kontakt.by;
  document.querySelector("#k-hobby").textContent = "Hobbyer: " + kontakt.hobbyer.join(", ") + (kontakt.telefon ? " · Tlf: " + kontakt.telefon : "");
  document.querySelector("#objekt").textContent = JSON.stringify(kontakt, null, 2);
}
vis();

document.querySelector("#flytt").addEventListener("click", () => {
  kontakt.by = "Bergen";        // endre en egenskap
  vis();
});
document.querySelector("#tlf").addEventListener("click", () => {
  kontakt["telefon"] = "12345678"; // legg til en ny egenskap
  vis();
});
