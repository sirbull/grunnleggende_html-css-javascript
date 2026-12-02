// Bytter display på boksene. Se hvordan width og padding oppfører seg.
document.querySelector("#valg").addEventListener("change", event => {
  for (const boks of document.querySelectorAll(".boks")) {
    boks.style.display = event.target.value;
  }
});
