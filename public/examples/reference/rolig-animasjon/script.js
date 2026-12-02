document.querySelector("#simuler").addEventListener("change", event => {
  document.body.classList.toggle("rolig", event.target.checked);
});

// JavaScript kan også spørre om innstillingen:
const vilHaRo = matchMedia("(prefers-reduced-motion: reduce)").matches;
console.log("Brukeren ønsker mindre bevegelse:", vilHaRo);
