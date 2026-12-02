document.querySelector("#sjekk").addEventListener("click", () => {
  const alder = Number(document.querySelector("#alder").value);
  const student = document.querySelector("#student").checked;
  let svar;

  if (alder < 0 || alder > 120) {
    svar = "Det ser ikke ut som en ekte alder.";
  } else if (alder < 12) {
    svar = "Barnebillett: 80 kr";
  } else if (alder >= 67) {
    svar = "Honnørbillett: 90 kr";
  } else if (student) {
    svar = "Studentbillett: 100 kr";
  } else {
    svar = "Voksenbillett: 140 kr";
  }

  document.querySelector("#svar").textContent = svar;
});
