// Legger en ny <li> nederst i handlelisten.
document.querySelector("#legg-til").addEventListener("click", () => {
  const felt = document.querySelector("#ny-vare");
  if (felt.value === "") return;
  const punkt = document.createElement("li");
  punkt.textContent = felt.value;
  document.querySelector("#handleliste").append(punkt);
  felt.value = "";
  felt.focus();
});
