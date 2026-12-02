let antall = 1;
const visning = document.querySelector("#antall");
const minus = document.querySelector("#minus");

function oppdater() {
  visning.textContent = antall;
  minus.disabled = antall === 1; // kan ikke gå under 1
}
oppdater();

minus.addEventListener("click", () => { antall--; oppdater(); });
document.querySelector("#pluss").addEventListener("click", () => { antall++; oppdater(); });

// Knappen skrus av mens «bestillingen sendes», så ingen trykker to ganger.
const bestill = document.querySelector("#bestill");
bestill.addEventListener("click", () => {
  bestill.disabled = true;
  bestill.textContent = "Sender …";
  setTimeout(() => {
    document.querySelector("#melding").textContent = "Takk! Du har bestilt " + antall + " billett(er).";
    bestill.textContent = "Bestill";
    bestill.disabled = false;
  }, 1500);
});
