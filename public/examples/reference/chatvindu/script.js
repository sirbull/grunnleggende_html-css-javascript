let nr = 1;
const chat = document.querySelector("#chat");
document.querySelector("#ny").addEventListener("click", () => {
  const p = document.createElement("p");
  p.innerHTML = "<b>Du:</b> Melding nummer " + nr++;
  chat.append(p);
  chat.scrollTop = chat.scrollHeight; // scroll til bunnen
});
