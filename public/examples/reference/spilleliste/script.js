const sanger = ["Ja, vi elsker", "Mitt lille land", "Kom igjen"];

function vis() {
  const liste = document.querySelector("#liste");
  liste.textContent = "";
  for (const sang of sanger) {
    const li = document.createElement("li");
    li.textContent = sang;
    liste.append(li);
  }
  document.querySelector("#info").textContent =
    sanger.length + " sanger. Første: " + sanger[0] + ". Siste: " + sanger[sanger.length - 1] + ".";
}
vis();

document.querySelector("#legg-til").addEventListener("click", () => {
  const felt = document.querySelector("#ny");
  if (felt.value) sanger.push(felt.value);
  felt.value = "";
  vis();
});
document.querySelector("#fjern").addEventListener("click", () => {
  sanger.pop();
  vis();
});
document.querySelector("#stokk").addEventListener("click", () => {
  const forste = sanger.shift();
  sanger.push(forste);
  vis();
});
