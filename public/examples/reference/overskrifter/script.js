// Lager innholdsfortegnelsen automatisk fra overskriftene.
// Nivået (h2, h3 …) bestemmer hvor langt inn hver linje rykkes.
const liste = document.querySelector("#innhold");
const overskrifter = document.querySelectorAll("h2, h3, h4, h5, h6");

for (const overskrift of overskrifter) {
  if (overskrift.closest("nav")) continue; // hopp over «Innhold»
  const niva = overskrift.tagName[1]; // "H3" blir "3"
  const punkt = document.createElement("li");
  punkt.className = "niva-" + niva;
  punkt.textContent = overskrift.tagName.toLowerCase() + ": " + overskrift.textContent;
  liste.append(punkt);
}
