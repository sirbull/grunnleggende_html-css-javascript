let kast = [];

document.querySelector("#kast").onclick = () => {
  const tall = Math.floor(Math.random() * 6) + 1;
  kast.push(tall);
  document.querySelector("#terning").textContent = tall;
  document.querySelector("#historikk").textContent = "Dine kast: " + kast.join(", ");
};
