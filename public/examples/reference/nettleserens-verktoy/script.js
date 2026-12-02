const vis = (id, tekst) => document.querySelector(id).textContent = tekst;

document.querySelector("#tid").onclick = () =>
  vis("#tid-ut", new Date().toLocaleTimeString("nb-NO"));

document.querySelector("#sprak").onclick = () =>
  vis("#sprak-ut", navigator.language);

document.querySelector("#skjerm").onclick = () =>
  vis("#skjerm-ut", innerWidth + " × " + innerHeight + " piksler");

document.querySelector("#timer").onclick = () => {
  vis("#timer-ut", "Venter 2 sekunder …");
  setTimeout(() => vis("#timer-ut", "Ferdig!"), 2000);
};

document.querySelector("#lagre").onclick = () => {
  const antall = Number(localStorage.getItem("antall") ?? 0) + 1;
  localStorage.setItem("antall", antall);
  vis("#lagre-ut", "Lagret " + antall + " gang(er)");
};
