// Når søket åpnes, flyttes markøren rett inn i feltet
document.querySelector("#apne-sok").addEventListener("click", () => {
  document.querySelector("#sok").hidden = false;
  document.querySelector("#sokefelt").focus();
});

// Ved feil flyttes fokus til feltet som må rettes
document.querySelector("#registrer").addEventListener("submit", event => {
  event.preventDefault();
  const epost = document.querySelector("#epost");
  if (!epost.value.includes("@")) {
    document.querySelector("#feil").textContent = "E-posten må inneholde @.";
    epost.focus();
  } else {
    document.querySelector("#feil").textContent = "";
  }
});
