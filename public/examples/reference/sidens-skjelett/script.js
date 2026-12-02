// Teksten i <pre> viser hvordan en hel HTML-fil ser ut.
document.querySelector("#skjelett").textContent =
"<!doctype html>\n" +
"<html lang=\"nb\">\n" +
"  <head>\n" +
"    <meta charset=\"utf-8\">\n" +
"    <meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n" +
"    <title>Kafé Solsikke</title>\n" +
"    <link rel=\"stylesheet\" href=\"style.css\">\n" +
"  </head>\n" +
"  <body>\n" +
"    <h1>Kafé Solsikke</h1>\n" +
"    <script src=\"script.js\"></script>\n" +
"  </body>\n" +
"</html>";

// Her leser vi det nettleseren faktisk vet om denne siden.
document.title = "Kafé Solsikke";
function visInfo() {
  document.querySelector("#tittel").textContent = document.title;
  document.querySelector("#sprak").textContent = document.documentElement.lang;
  document.querySelector("#tegnsett").textContent = document.characterSet;
  document.querySelector("#antall").textContent = document.body.querySelectorAll("*").length;
}
visInfo();

document.querySelector("#sett-tittel").addEventListener("click", () => {
  document.title = document.querySelector("#ny-tittel").value;
  visInfo();
});
