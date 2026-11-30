// Composer un morceau note par note pour LMMS 1.2 : écrit le projet (.mmp, XML) puis le rend en WAV sans interface.
// Les instruments viennent des préréglages fournis avec LMMS (.xpf, .xiz de ZynAddSubFX) ou d'un échantillon (.ogg, .wav).
import { readFileSync, writeFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

export const LMMS = "D:/Logiciels/LMMS/lmms.exe";
export const DONNEES = "D:/Logiciels/LMMS/data";
const ICI = dirname(fileURLToPath(import.meta.url));

// Une mesure en 4/4 vaut 192 tics, un temps 48, une double croche 12.
export const MESURE = 192, TEMPS = 48, CROCHE = 24, DOUBLE = 12;

// Nom de note (« D3 », « F#4 », « Bb2 ») vers la touche LMMS (A4 = 57, soit MIDI − 12).
export function touche(nom) {
  const m = /^([A-G])([#b]?)(-?\d)$/.exec(nom);
  if (!m) throw new Error(`Note illisible : ${nom}`);
  const base = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]];
  return +m[3] * 12 + base + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0);
}

const attr = (t) => String(t).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

// Le gabarit d'une piste ZynAddSubFX (maître complet) : on y remplace seulement l'instrument de la première partie.
const GABARIT_ZYN = () => readFileSync(join(ICI, "lmms-zyn-gabarit.xml"), "utf8");

// Rend le bloc <instrumenttrack> d'un instrument, d'après son fichier.
function blocInstrument(source) {
  const chemin = /^[A-Za-z]:|^\//.test(source) ? source : join(DONNEES, source);
  if (/\.xpf$/i.test(chemin)) {
    const t = readFileSync(chemin, "utf8");
    // Attention : « <instrumenttracksettings » commence comme « <instrumenttrack » ; on vise la balise exacte.
    return t.slice(t.search(/<instrumenttrack[\s>]/), t.lastIndexOf("</instrumenttrack>") + "</instrumenttrack>".length);
  }
  if (/\.xiz$/i.test(chemin)) {
    const xiz = gunzipSync(readFileSync(chemin)).toString("utf8");
    const instrument = xiz.slice(xiz.indexOf("<INSTRUMENT>"), xiz.lastIndexOf("</INSTRUMENT>") + "</INSTRUMENT>".length);
    return GABARIT_ZYN().replace(/<INSTRUMENT>[\s\S]*<\/INSTRUMENT>/, instrument);
  }
  // Échantillon : lecteur de fichier audio, joué à sa hauteur d'origine sur la touche 57 (A4).
  const src = chemin.startsWith(DONNEES) ? chemin.slice(DONNEES.length + 1).replace(/^samples\//, "") : chemin;
  return `<instrumenttrack pan="0" fxch="0" pitch="0" basenote="57" vol="100"><instrument name="audiofileprocessor">` +
    `<audiofileprocessor reversed="0" looped="0" eframe="1" sframe="0" src="${attr(src)}" amp="100" interp="1" stutter="0"/></instrument>` +
    `<eldata fres="0.5" ftype="0" fcut="14000" fwet="0"/><chordcreator chord="0" chordrange="1" chord-enabled="0"/>` +
    `<arpeggiator arp-enabled="0"/><midiport readable="0" writable="0"/><fxchain numofeffects="0" enabled="0"/></instrumenttrack>`;
}

// Écrit le projet. piste = { nom, instrument, vol (0-200), pan (-100..100), notes: [{ k, pos, len, v }] } ; pos et len en tics.
export function ecrireProjet(fichier, { bpm, mesures, pistes, volume = 100 }) {
  const longueur = mesures * MESURE;
  const xmlPistes = pistes.map((p) => {
    let bloc = blocInstrument(p.instrument)
      .replace(/(<instrumenttrack\b[^>]*?)\svol="[^"]*"/, "$1").replace(/(<instrumenttrack\b[^>]*?)\span="[^"]*"/, "$1")
      .replace(/<instrumenttrack\b/, `<instrumenttrack vol="${p.vol ?? 100}" pan="${p.pan ?? 0}"`);
    const notes = p.notes.map((n) =>
      `<note pan="0" key="${typeof n.k === "string" ? touche(n.k) : n.k}" vol="${Math.round(n.v ?? 100)}" pos="${Math.round(n.pos)}" len="${Math.round(n.len)}"/>`).join("");
    return `<track muted="0" type="0" name="${attr(p.nom)}" solo="0">${bloc}` +
      `<pattern steps="16" muted="0" type="1" name="${attr(p.nom)}" pos="0" len="${longueur}" frozen="0">${notes}</pattern></track>`;
  }).join("\n");
  const xml = `<?xml version="1.0"?>\n<!DOCTYPE lmms-project>\n<lmms-project version="1.0" creator="LMMS" creatorversion="1.2.2" type="song">` +
    `<head timesig_numerator="4" mastervol="${volume}" timesig_denominator="4" bpm="${bpm}" masterpitch="0"/><song>` +
    `<trackcontainer type="song">\n${xmlPistes}\n</trackcontainer>` +
    `<fxmixer><fxchannel num="0" muted="0" volume="1" name="Master"><fxchain numofeffects="0" enabled="0"/></fxchannel></fxmixer>` +
    `<timeline lp0pos="0" lp1pos="${longueur}" lpstate="0"/><controllers/></song></lmms-project>\n`;
  writeFileSync(fichier, xml);
  return fichier;
}

// Rend le projet en WAV 44,1 kHz (LMMS ajoute la queue des sons après la dernière mesure).
export function rendre(projet, wav) {
  execFileSync(LMMS, ["render", projet, "-o", wav, "-f", "wav", "-i", "sincbest"], { stdio: ["ignore", "ignore", "pipe"] });
  return wav;
}
