// Refabrique le gabarit ZynAddSubFX de lib/lmms.mjs (lmms-zyn-gabarit.xml) depuis une démo livrée avec LMMS.
// Un instrument ZynAddSubFX, dans un projet LMMS, veut tout le « maître » (16 parties) : on prend celui d'une démo,
// et lmms.mjs n'y remplace que <INSTRUMENT> par celui du préréglage .xiz voulu.
// Usage : node fabriquer-gabarit-zyn.mjs [D:/Logiciels/LMMS] → lib/lmms-zyn-gabarit.xml
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const LMMS = process.argv[2] ?? "D:/Logiciels/LMMS";
const demo = `${LMMS}/data/projects/demos/Shovon-ProgressiveHousePluckDemo.mmpz`;
const xml = execFileSync(`${LMMS}/lmms.exe`, ["dump", demo], { encoding: "utf8", maxBuffer: 1 << 26 });
const z = xml.indexOf('<instrument name="zynaddsubfx"');
const debut = xml.lastIndexOf("<instrumenttrack", z), fin = xml.indexOf("</instrumenttrack>", z) + "</instrumenttrack>".length;
const gabarit = xml.slice(debut, fin).replace(/fxch="\d+"/, 'fxch="0"').replace(/basenote="\d+"/, 'basenote="57"');
const sortie = join(dirname(fileURLToPath(import.meta.url)), "lib", "lmms-zyn-gabarit.xml");
writeFileSync(sortie, gabarit);
console.log("gabarit :", sortie, `(${gabarit.length} caractères)`);