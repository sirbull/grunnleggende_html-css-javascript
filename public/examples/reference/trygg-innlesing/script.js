document.querySelector("#les").addEventListener("click", () => {
  const svar = document.querySelector("#svar");
  try {
    // Koden her kan feile
    const innstillinger = JSON.parse(document.querySelector("#tekst").value);
    if (!innstillinger.tema) throw new Error("Mangler «tema».");
    svar.textContent = "Tema: " + innstillinger.tema + ", språk: " + innstillinger.språk;
    svar.className = "ok";
  } catch (feil) {
    // Hit kommer vi hvis noe i try feilet – siden krasjer ikke
    svar.textContent = "Kunne ikke lese innstillingene: " + feil.message;
    svar.className = "feil";
  } finally {
    // Kjører uansett
    console.log("Ferdig med å prøve.");
  }
});
