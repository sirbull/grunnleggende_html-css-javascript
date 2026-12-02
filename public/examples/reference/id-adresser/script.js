// getElementById henter elementet med en bestemt id. Uten # foran.
const knapp = document.getElementById("bytt");
const velkommen = document.getElementById("velkommen");

knapp.addEventListener("click", () => {
  velkommen.textContent = "Hyggelig å se deg igjen!";
});
