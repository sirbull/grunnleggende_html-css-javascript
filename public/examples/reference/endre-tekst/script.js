const hilsen = document.querySelector("#hilsen");
const navn = document.querySelector("#navn");

// textContent: alt blir vanlig tekst, også < og >
document.querySelector("#tekst").addEventListener("click", () => {
  hilsen.textContent = "Hei, " + navn.value + "!";
});

// innerHTML: teksten tolkes som HTML
document.querySelector("#html").addEventListener("click", () => {
  hilsen.innerHTML = "Hei, " + navn.value + "!";
});

// innerHTML er nyttig for HTML DU selv har skrevet:
const varer = ["Melk", "Brød", "Ost"];
document.querySelector("#liste").innerHTML = varer.map(v => "<li>" + v + "</li>").join("");
