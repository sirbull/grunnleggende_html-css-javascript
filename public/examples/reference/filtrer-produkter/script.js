const knapper = document.querySelectorAll("[data-vis]");
const produkter = document.querySelectorAll(".produkter li");

for (const knapp of knapper) {
  knapp.addEventListener("click", () => {
    // data-vis="ski" leses som knapp.dataset.vis
    const valgt = knapp.dataset.vis;
    for (const produkt of produkter) {
      produkt.hidden = valgt !== "alle" && produkt.dataset.kategori !== valgt;
    }
  });
}
