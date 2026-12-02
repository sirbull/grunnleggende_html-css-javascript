// title-attributtet kan også leses av JavaScript.
const ordliste = document.querySelector("#ordliste");
for (const forkortelse of document.querySelectorAll("abbr")) {
  const ord = document.createElement("dt");
  ord.textContent = forkortelse.textContent;
  const forklaring = document.createElement("dd");
  forklaring.textContent = forkortelse.title;
  ordliste.append(ord, forklaring);
}
