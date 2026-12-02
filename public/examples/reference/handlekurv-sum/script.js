function regn() {
  const pris = Number(document.querySelector("#pris").value);
  const antall = Number(document.querySelector("#antall").value);
  const medlem = document.querySelector("#medlem").checked;

  const sum = pris * antall;                       // *  ganger
  const rabatt = medlem ? sum * 0.1 : 0;           // ?: velg en verdi
  const totalt = sum - rabatt;                     // -  minus
  const gratisFrakt = totalt >= 300;               // >= større eller lik
  const partall = antall % 2 === 0;                // %  rest etter deling, === lik

  document.querySelector("#regnestykke").innerHTML =
    "<li>" + pris + " * " + antall + " = " + sum + " kr</li>" +
    "<li>Rabatt: " + rabatt + " kr</li>" +
    "<li>Totalt: " + totalt + " kr</li>" +
    "<li>Gratis frakt (>= 300): " + gratisFrakt + "</li>" +
    "<li>Partall antall (% 2 === 0): " + partall + "</li>" +
    "<li>Medlem && gratis frakt: " + (medlem && gratisFrakt) + "</li>";
}
for (const felt of document.querySelectorAll("input")) felt.addEventListener("input", regn);
regn();
