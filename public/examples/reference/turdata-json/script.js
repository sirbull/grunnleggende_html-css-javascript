// JSON.parse: tekst → JavaScript-objekt
const jsonTekst = document.querySelector("#kilde").textContent;
const tur = JSON.parse(jsonTekst);
document.querySelector("#resultat").textContent = `${tur.tittel}: ${tur.lengdeKm} km`;

// JSON.stringify: JavaScript-objekt → tekst
document.querySelector("#lagre").addEventListener("click", () => {
  const nyTur = {
    tittel: document.querySelector("#tittel").value,
    lengdeKm: Number(document.querySelector("#km").value),
    dato: "2026-06-01",
  };
  document.querySelector("#ut").textContent = JSON.stringify(nyTur, null, 2);
});

// Ødelagt JSON gir en feil. Prøv å fjerne en " i <pre> i HTML-fanen.
