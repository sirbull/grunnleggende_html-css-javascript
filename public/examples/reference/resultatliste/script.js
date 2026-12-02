// Nye punkter havner sist. Se at :last-child flytter seg.
let nr = 1;
document.querySelector("#ny").addEventListener("click", () => {
  const li = document.createElement("li");
  li.textContent = "Ny løper " + nr++ + " – 25:00";
  document.querySelector(".resultater").append(li);
});
