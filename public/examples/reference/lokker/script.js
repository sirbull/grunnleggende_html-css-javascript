// for: når du vet hvor mange ganger
function lagTabell() {
  const tall = Number(document.querySelector("#tall").value);
  const liste = document.querySelector("#gangetabell");
  liste.textContent = "";
  for (let i = 1; i <= 10; i++) {
    const li = document.createElement("li");
    li.textContent = i + " × " + tall + " = " + i * tall;
    liste.append(li);
  }
}
document.querySelector("#tall").addEventListener("input", lagTabell);
lagTabell();

// for…of: én gang for hvert element i en liste
const venner = ["Ada", "Linus", "Grace", "Tim"];
for (const venn of venner) {
  const li = document.createElement("li");
  li.textContent = "Hei, " + venn + "!";
  document.querySelector("#hilsener").append(li);
}

// while: når du ikke vet hvor mange ganger
document.querySelector("#kast").addEventListener("click", () => {
  const terninger = ["", "⚀", "⚁", "⚂", "⚃", "⚄", "⚅"];
  let kast = 0;
  let tekst = "";
  while (kast !== 6) {
    kast = Math.floor(Math.random() * 6) + 1;
    tekst += terninger[kast] + " ";
  }
  document.querySelector("#kastene").textContent = tekst;
});
