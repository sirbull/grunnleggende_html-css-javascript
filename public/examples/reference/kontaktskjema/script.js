const skjema = document.querySelector("#kontakt");

skjema.addEventListener("submit", event => {
  // 1. Stopp nettleseren fra å sende skjemaet og laste siden på nytt.
  event.preventDefault();

  // 2. Hent alle feltene på én gang. Nøklene er name-attributtene.
  const data = new FormData(skjema);
  const navn = data.get("navn");
  const emne = data.get("emne");

  // 3. Vis en kvittering og skjul skjemaet.
  document.querySelector("#oppsummering").textContent =
    "Hei " + navn + "! Vi har fått din melding om «" + emne + "» og svarer snart.";
  document.querySelector("#kvittering").hidden = false;
  skjema.hidden = true;
});
