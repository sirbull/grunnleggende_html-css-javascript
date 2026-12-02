// ---- Hjelpekode: du trenger ikke forstå denne delen ----
// Verkstedet kan ikke hente lyd- og videofiler, så vi lager dem her.
// På din egen side skriver du bare <source src="lyd.mp3" type="audio/mpeg">.
function lagTone(hz) {
  const rate = 8000, lengde = rate;
  const data = new Uint8Array(44 + lengde);
  const v = new DataView(data.buffer);
  const skriv = (pos, tekst) => [...tekst].forEach((t, i) => data[pos + i] = t.charCodeAt(0));
  skriv(0, "RIFF"); v.setUint32(4, 36 + lengde, true); skriv(8, "WAVEfmt ");
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, rate, true); v.setUint32(28, rate, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true);
  skriv(36, "data"); v.setUint32(40, lengde, true);
  for (let i = 0; i < lengde; i++) data[44 + i] = 128 + 50 * Math.sin(2 * Math.PI * hz * i / rate);
  return URL.createObjectURL(new Blob([data], { type: "audio/wav" }));
}
const lerret = document.createElement("canvas");
lerret.width = 320; lerret.height = 180;
const tegn = lerret.getContext("2d");
let x = 0;
setInterval(() => {
  tegn.fillStyle = "#cfe3f0"; tegn.fillRect(0, 0, 320, 180);
  tegn.fillStyle = "#174f42"; tegn.beginPath(); tegn.arc(x, 90, 25, 0, Math.PI * 2); tegn.fill();
  x = (x + 4) % 320;
}, 40);
if (lerret.captureStream) document.querySelector("#video").srcObject = lerret.captureStream(25);
// ---- Slutt på hjelpekoden ----

// Bytt lydkilde: endre src på <source> og be <audio> laste inn på nytt.
const lyd = document.querySelector("#lyd");
document.querySelector("#lydkilde").src = lagTone(262);
lyd.load();

for (const knapp of document.querySelectorAll("[data-hz]")) {
  knapp.addEventListener("click", () => {
    document.querySelector("#lydkilde").src = lagTone(Number(knapp.dataset.hz));
    lyd.load();
    lyd.play();
  });
}
