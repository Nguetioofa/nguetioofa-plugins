// Voix off par Azure AI Speech (palier gratuit F0 : 500 000 caractères neuronaux par mois).
// La clé et la région sont lues dans D:/Logiciels/atelier-video/secrets/azure-tts.local (hors projets) et ne sont jamais affichées.
// Usage en ligne de commande : node voix-azure.mjs "<texte>" <fichier.mp3> [voix] [débit, ex. "+5%"]
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const FICHIER_CLE = process.env.AZURE_TTS_FICHIER ?? "D:/Logiciels/atelier-video/secrets/azure-tts.local";

// Lit « cle=… » et « region=… » ; rien ne sort de cette fonction hors de l'appel à Azure.
function identifiants() {
  const valeurs = {};
  for (const ligne of readFileSync(FICHIER_CLE, "utf8").split(/\r?\n/)) {
    const m = ligne.match(/^\s*(cle|region)\s*=\s*(.+?)\s*$/i);
    if (m) valeurs[m[1].toLowerCase()] = m[2];
  }
  if (!valeurs.cle || !valeurs.region) throw new Error("azure-tts.local doit contenir les lignes cle=… et region=…");
  return valeurs;
}

// Prononciation : chaque projet déclare ses corrections (une marque mal lue, un sigle…) ; elles s'appliquent au texte LU
// seulement, les sous-titres gardent l'écriture juste. Exemple : ajouterPrononciation(/MaMarque/g, "Mamarque").
const corrections = [];
export function ajouterPrononciation(motif, remplacement) { corrections.push([motif, remplacement]); }
export const prononcer = (t) => corrections.reduce((x, [m, r]) => x.replace(m, r), t);
const echapper = (t) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// Synthétise une phrase en MP3 (24 kHz, 96 kbit/s, mono), au débit voulu.
// `langue` (facultatif, ex. "en-GB") : langue de lecture d'une voix multilingue ; sans elle, rien ne change.
export async function voixAzure(texte, fichier, voix = "fr-FR-DeniseNeural", debit = "+0%", langue = null) {
  const { cle, region } = identifiants();
  const lu = echapper(prononcer(texte));
  const corps = langue ? `<lang xml:lang="${langue}">${lu}</lang>` : lu;
  const ssml = `<speak version="1.0" xml:lang="fr-FR" xmlns="http://www.w3.org/2001/10/synthesis">`
    + `<voice name="${voix}"><prosody rate="${debit}">${corps}</prosody></voice></speak>`;
  const reponse = await fetch(`https://${region}.tts.speech.microsoft.com/cognitiveservices/v1`, {
    method: "POST",
    headers: {
      "Ocp-Apim-Subscription-Key": cle,
      "Content-Type": "application/ssml+xml",
      "X-Microsoft-OutputFormat": "audio-24khz-96kbitrate-mono-mp3",
      "User-Agent": "atelier-video",
    },
    body: ssml,
  });
  // Le message d'erreur d'Azure ne contient pas la clé : on peut l'afficher pour comprendre.
  if (!reponse.ok) throw new Error(`Azure TTS ${reponse.status} : ${await reponse.text()}`);
  writeFileSync(fichier, Buffer.from(await reponse.arrayBuffer()));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [texte, fichier, voix, debit] = process.argv.slice(2);
  await voixAzure(texte, fichier, voix, debit);
  console.log("voix écrite :", fichier);
}
