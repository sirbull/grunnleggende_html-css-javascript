const lapp = document.querySelector("#lapp");
const status = document.querySelector("#status");

// Les det som er lagret fra før (null hvis ingenting)
lapp.value = localStorage.getItem("huskelapp") ?? "";

// Lagre hver gang teksten endres
lapp.addEventListener("input", () => {
  localStorage.setItem("huskelapp", lapp.value);
  status.textContent = "Lagret.";
});

// Leser rett fra lagringen, ikke fra tekstboksen
document.querySelector("#vis").addEventListener("click", () => {
  document.querySelector("#lagret").textContent = localStorage.getItem("huskelapp") ?? "(ingenting)";
});

document.querySelector("#slett").addEventListener("click", () => {
  localStorage.removeItem("huskelapp");
  lapp.value = "";
  status.textContent = "Lappen er slettet.";
});
