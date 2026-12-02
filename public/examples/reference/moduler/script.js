// ---- Hjelpekode: verkstedet har bare én JS-fil ----
// Derfor later vi som om teksten under er filen «matte.js».
// På din egen side lager du filen matte.js og hopper over dette.
const matteJs = `
  export const MOMS = 0.25;
  export function leggSammen(a, b) {
    return a + b;
  }
  export default function moms(belop) {
    return belop * MOMS;
  }
`;
const filnavn = URL.createObjectURL(new Blob([matteJs], { type: "text/javascript" }));
// ---- Slutt på hjelpekoden ----

// I en ekte fil ville dette stått øverst:
// import moms, { leggSammen } from "./matte.js";
const { default: moms, leggSammen } = await import(filnavn);

document.querySelector("#sum").textContent = leggSammen(3, 4);
document.querySelector("#moms").textContent = moms(200) + " kr";
