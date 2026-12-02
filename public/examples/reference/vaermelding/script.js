// Verkstedet kan ikke hente fra internett, så «serveren» er en data-URL med JSON.
// På en ekte side skriver du for eksempel fetch("vaer.json") eller adressen til et API.
const adresse = "data:application/json," + encodeURIComponent('{"sted":"Bergen","temp":12,"ikon":"🌧"}');

// Lager en pause, så du rekker å se «Henter …». Den returnerer et Promise.
const vent = ms => new Promise(ferdig => setTimeout(ferdig, ms));

async function hentVaer() {
  const status = document.querySelector("#status");
  status.textContent = "Henter …";
  await vent(800);

  const svar = await fetch(adresse);      // vent på svaret
  const data = await svar.json();         // vent på at JSON blir lest

  document.querySelector("#sted").textContent = data.sted;
  document.querySelector("#temp").textContent = data.temp;
  document.querySelector("#ikon").textContent = data.ikon;
  document.querySelector("#vaer").hidden = false;
  status.textContent = "Oppdatert.";
}

document.querySelector("#hent").addEventListener("click", hentVaer);

// Det samme med .then i stedet for await:
// fetch(adresse).then(svar => svar.json()).then(data => console.log(data));
