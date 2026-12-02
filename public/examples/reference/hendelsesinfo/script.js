const info = document.querySelector("#info");

// Funksjonen får et event-objekt med detaljer om hva som skjedde
document.querySelector("#flate").addEventListener("click", event => {
  info.textContent =
    "type: " + event.type + "\n" +
    "target: <" + event.target.tagName.toLowerCase() + ">\n" +
    "offsetX: " + event.offsetX + ", offsetY: " + event.offsetY;
});

document.querySelector("#felt").addEventListener("keydown", event => {
  info.textContent =
    "type: " + event.type + "\n" +
    "key: " + event.key + "\n" +
    "shiftKey: " + event.shiftKey;
  if (event.key === "Enter") info.textContent += "\nDu trykket Enter!";
});
