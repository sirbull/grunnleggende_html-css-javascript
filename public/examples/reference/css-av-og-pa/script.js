// Slår av og på alle <style>-elementene på siden, også din CSS.
const bryter = document.querySelector("#bryter");
bryter.addEventListener("click", () => {
  const stiler = document.querySelectorAll("style");
  const av = !stiler[0].disabled;
  for (const stil of stiler) stil.disabled = av;
  bryter.textContent = av ? "Slå CSS på" : "Slå CSS av";
});
