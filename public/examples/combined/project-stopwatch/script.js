let tideler = 0;
let klokke = null;

function vis() {
  const sekunder = (tideler / 10).toFixed(1);
  document.querySelector("#tid").textContent = sekunder.replace(".", ",") + " s";
  document.querySelector("#start").disabled = klokke !== null;
  document.querySelector("#pause").disabled = klokke === null;
}

document.querySelector("#start").onclick = () => {
  klokke = setInterval(() => {
    tideler++;
    vis();
  }, 100);
  vis();
};

document.querySelector("#pause").onclick = () => {
  clearInterval(klokke);
  klokke = null;
  vis();
};

document.querySelector("#nullstill").onclick = () => {
  clearInterval(klokke);
  klokke = null;
  tideler = 0;
  vis();
};

vis();
