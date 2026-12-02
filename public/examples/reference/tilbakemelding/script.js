const felt = document.querySelector("#tekst");
const teller = document.querySelector("#teller");
const visning = document.querySelector("#visning");

// "input" skjer for hvert tegn du skriver, limer inn eller sletter.
felt.addEventListener("input", () => {
  const antall = felt.value.length;
  teller.textContent = antall + " / 200 tegn";
  teller.classList.toggle("nesten-full", antall > 180);
  visning.textContent = felt.value || "Teksten din vises her mens du skriver.";
});
