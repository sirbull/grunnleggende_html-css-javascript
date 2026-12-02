let navn = "Mia";           // string: tekst
let alder = 14;             // number: tall
let harKjaeledyr = true;    // boolean: true eller false
let favorittfilm = null;    // null: «ingen verdi», satt med vilje
let telefon;                // undefined: aldri gitt en verdi

function visProfil() {
  const rader = [
    ["navn", navn], ["alder", alder], ["harKjaeledyr", harKjaeledyr],
    ["favorittfilm", favorittfilm], ["telefon", telefon],
    ["navn.length", navn.length], ['"Hei " + navn', "Hei " + navn],
    ['"5" + 5', "5" + 5], ["5 + 5", 5 + 5], ["alder >= 13", alder >= 13],
  ];
  const tabell = document.querySelector("#tabell");
  tabell.textContent = "";
  for (const [kode, verdi] of rader) {
    const tr = document.createElement("tr");
    for (const tekst of [kode, String(verdi), typeof verdi]) {
      const td = document.createElement("td");
      td.textContent = tekst;
      tr.append(td);
    }
    tabell.append(tr);
  }
}
visProfil();

document.querySelector("#bursdag").addEventListener("click", () => {
  alder = alder + 1;
  visProfil();
});
