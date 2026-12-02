// Viser hvilket element som har fokus akkurat nå
document.addEventListener("focusin", event => {
  const el = event.target;
  document.querySelector("#fokus").textContent =
    "Fokus: <" + el.tagName.toLowerCase() + "> " + (el.textContent.trim() || el.labels?.[0]?.textContent || "");
});
document.querySelector("#ekte").addEventListener("click", event => {
  event.target.textContent = "Trykket (mus eller tastatur)";
});
