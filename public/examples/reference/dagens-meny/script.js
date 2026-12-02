function visMeny() {
  const dag = document.querySelector("#dag").value;
  let rett;

  switch (dag) {
    case "mandag":
      rett = "🍝 Spaghetti";
      break;
    case "tirsdag":
      rett = "🌮 Taco";
      break;
    case "onsdag":
    case "torsdag":          // to dager med samme rett
      rett = "🍲 Suppe";
      break;
    case "fredag":
      rett = "🍕 Pizza";
      break;
    default:                 // alt annet
      rett = "Kantina er stengt i helgen.";
  }

  document.querySelector("#meny").textContent = rett;
}

document.querySelector("#dag").addEventListener("change", visMeny);
visMeny();
