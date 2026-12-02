// Klikk på en celle for å se hvilken rad og kolonne den hører til.
for (const celle of document.querySelectorAll("td")) {
  celle.addEventListener("click", () => {
    const rad = celle.closest("tr");
    const tid = rad.querySelector("th").textContent;
    const kolonne = celle.cellIndex;
    const dag = document.querySelectorAll("thead th")[kolonne].textContent;
    document.querySelector("#valgt").textContent = dag + " kl. " + tid + ": " + celle.textContent;
  });
}
