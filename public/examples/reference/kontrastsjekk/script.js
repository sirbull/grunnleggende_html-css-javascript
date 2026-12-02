// Regner ut kontrastforholdet slik WCAG beskriver det.
function lyshet(hex) {
  const kanaler = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map(c => c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * kanaler[0] + 0.7152 * kanaler[1] + 0.0722 * kanaler[2];
}

function sjekk() {
  const tekst = document.querySelector("#tekst").value;
  const bakgrunn = document.querySelector("#bakgrunn").value;
  const prove = document.querySelector("#prove");
  prove.style.color = tekst;
  prove.style.background = bakgrunn;
  const [lys, mork] = [lyshet(tekst), lyshet(bakgrunn)].sort((a, b) => b - a);
  const forhold = (lys + 0.05) / (mork + 0.05);
  document.querySelector("#forhold").textContent = forhold.toFixed(2) + " : 1";
  document.querySelector("#dom").textContent =
    forhold >= 4.5 ? "✅ Godkjent for all tekst" : forhold >= 3 ? "⚠️ Bare for stor tekst" : "❌ For lav kontrast";
}

document.querySelector("#tekst").addEventListener("input", sjekk);
document.querySelector("#bakgrunn").addEventListener("input", sjekk);
sjekk();
