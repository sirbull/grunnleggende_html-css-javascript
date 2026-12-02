const alle = document.querySelectorAll("details");
document.querySelector("#apne").addEventListener("click", () => {
  for (const d of alle) d.open = true;
});
document.querySelector("#lukke").addEventListener("click", () => {
  for (const d of alle) d.open = false;
});
