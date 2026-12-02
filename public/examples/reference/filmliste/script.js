const filmer = [
  { tittel: "Flåklypa Grand Prix", terning: 6, barn: true },
  { tittel: "Kon-Tiki", terning: 5, barn: false },
  { tittel: "Elling", terning: 5, barn: false },
  { tittel: "Karsten og Petra", terning: 4, barn: true },
  { tittel: "Bølgen", terning: 4, barn: false },
  { tittel: "Kjære Mamma", terning: 2, barn: false },
];

function vis() {
  const min = Number(document.querySelector("#min").value);
  const barn = document.querySelector("#barn").checked;
  document.querySelector("#min-v").textContent = min;

  // filter: behold bare filmene der testen er sann
  const valgte = filmer.filter(film => film.terning >= min && (!barn || film.barn));

  // map: lag én tekstlinje for hver film
  const linjer = valgte.map(film => film.tittel + " – terningkast " + film.terning);

  const liste = document.querySelector("#liste");
  liste.textContent = "";
  for (const linje of linjer) {
    const li = document.createElement("li");
    li.textContent = linje;
    liste.append(li);
  }
  document.querySelector("#antall").textContent = valgte.length + " av " + filmer.length + " filmer";
}

document.querySelector("#min").addEventListener("input", vis);
document.querySelector("#barn").addEventListener("change", vis);
vis();
