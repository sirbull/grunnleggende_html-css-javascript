let antall = 0;

// addEventListener(hendelse, funksjon): kjør funksjonen hver gang hendelsen skjer
document.querySelector("#klikk").addEventListener("click", () => {
  antall++;
  document.querySelector("#antall").textContent = antall;
});

const lik = document.querySelector("#lik");
lik.addEventListener("click", () => {
  const liker = lik.getAttribute("aria-pressed") === "true";
  lik.setAttribute("aria-pressed", String(!liker));
  lik.textContent = liker ? "🤍 Lik" : "❤️ Liker";
});

// Andre hendelser virker på samme måte
document.querySelector("#dobbel").addEventListener("dblclick", event => {
  event.target.textContent = "Dobbeltklikket! 🎉";
});
