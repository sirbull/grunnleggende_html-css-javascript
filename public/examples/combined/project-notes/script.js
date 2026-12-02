const notat = document.querySelector("#notat");
const melding = document.querySelector("#melding");

notat.value = localStorage.getItem("notat") || "";

notat.oninput = () => {
  localStorage.setItem("notat", notat.value);
  melding.textContent = "Lagret.";
};

document.querySelector("#slett").onclick = () => {
  localStorage.removeItem("notat");
  notat.value = "";
  melding.textContent = "Notatet er slettet.";
  notat.focus();
};
