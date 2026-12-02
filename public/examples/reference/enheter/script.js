// Endrer grunnstørrelsen på hele siden. Se hvilke bokser som påvirkes.
document.querySelector("#rot").addEventListener("input", event => {
  document.documentElement.style.fontSize = event.target.value + "px";
  document.querySelector("#rot-v").textContent = event.target.value + "px";
});
