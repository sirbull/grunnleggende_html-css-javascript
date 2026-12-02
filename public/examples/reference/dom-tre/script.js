// DOM-en er nettleserens tre av objekter, bygd fra HTML-en.
// Denne funksjonen går gjennom treet og tegner det som tekst.
function tegnTre(element, innrykk = "") {
  let tekst = innrykk + "<" + element.tagName.toLowerCase() + ">\n";
  for (const barn of element.children) {
    tekst += tegnTre(barn, innrykk + "   ");
  }
  return tekst;
}

function vis() {
  document.querySelector("#tre").textContent = tegnTre(document.querySelector("#side"));
}
vis();

// Når JavaScript endrer DOM-en, endres siden – og treet.
document.querySelector("#legg-til").addEventListener("click", () => {
  const li = document.createElement("li");
  li.textContent = "Banan";
  document.querySelector("#side ul").append(li);
  vis();
});
