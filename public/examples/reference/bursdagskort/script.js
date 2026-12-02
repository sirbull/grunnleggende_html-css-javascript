function lagKort() {
  const navn = document.querySelector("#navn").value;
  const alder = Number(document.querySelector("#alder").value);
  const fra = document.querySelector("#fra").value;

  // Backticks (`) lar oss sette verdier rett inn med ${ } og skrive over flere linjer
  const tekst = `🎉 Gratulerer med dagen, ${navn}! 🎉
Du fyller ${alder} år i dag.
Neste år blir du ${alder + 1}.

Hilsen ${fra}`;

  document.querySelector("#kort").textContent = tekst;
}

for (const felt of document.querySelectorAll("input")) felt.addEventListener("input", lagKort);
lagKort();
