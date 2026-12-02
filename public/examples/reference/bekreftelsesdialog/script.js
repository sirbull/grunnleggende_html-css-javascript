const dialog = document.querySelector("#dialog");

document.querySelector("#slett").addEventListener("click", () => {
  dialog.showModal(); // åpner dialogen og låser resten av siden
});

// Knappene i <form method="dialog"> lukker dialogen.
// returnValue er value til knappen som ble trykket.
dialog.addEventListener("close", () => {
  if (dialog.returnValue === "slett") {
    document.querySelector("#liste").textContent = "";
    document.querySelector("#status").textContent = "Bildene er slettet.";
  } else {
    document.querySelector("#status").textContent = "Ingenting ble slettet.";
  }
});
