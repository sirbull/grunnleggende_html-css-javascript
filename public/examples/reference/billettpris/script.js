const film = document.querySelector("#film");
const antall = document.querySelector("#antall");
const popcorn = document.querySelector("#popcorn");

function regnUt() {
  let sum = Number(film.value) * Number(antall.value);
  if (popcorn.checked) sum += 60;
  document.querySelector("#sum").textContent = sum;
}

// "change" skjer når brukeren er ferdig med å velge.
film.addEventListener("change", regnUt);
antall.addEventListener("change", regnUt);
popcorn.addEventListener("change", regnUt);
