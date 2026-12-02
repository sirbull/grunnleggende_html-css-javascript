const kort = document.querySelector("#kort");

document.querySelector("#farge").addEventListener("input", event => {
  kort.style.backgroundColor = event.target.value;      // background-color → backgroundColor
});
document.querySelector("#storrelse").addEventListener("input", event => {
  kort.style.fontSize = event.target.value + "px";      // husk enheten!
});
document.querySelector("#vri").addEventListener("input", event => {
  kort.style.transform = "rotate(" + event.target.value + "deg)";
});
