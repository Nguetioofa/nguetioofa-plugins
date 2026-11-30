// Écrire un montage MLT (le moteur de Kdenlive et de Shotcut) depuis Node, puis le rendre par melt sans interface.
// Modèle : pistes vidéo A/B avec volets « luma » aux raccords, pistes audio mixées, volume animé (baisse de la musique sous la voix).
// Éprouvé sur melt 7.43 : sans transition, l'image est celle de la piste la plus haute non vide ; un volet luma a→b
// (a_track 0, b_track 1) fait entrer b, et `reverse=1` le fait sortir (retour à a).
import { writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";

export const MELT = "D:/Logiciels/Kdenlive/bin/melt.exe";
export const LUMAS = "D:/Logiciels/Kdenlive/bin/data/kdenlive/lumas/HD";

const echap = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const props = (o) => Object.entries(o).map(([k, v]) => `<property name="${k}">${echap(v)}</property>`).join("");

// Montage : fps entier ; temps en secondes dans l'API, convertis en images ici.
export class Montage {
  constructor({ largeur = 1920, hauteur = 1080, fps = 30 } = {}) {
    Object.assign(this, { largeur, hauteur, fps, producteurs: new Map(), pistes: [], transitions: [], filtres: [] });
  }
  img(s) { return Math.round(s * this.fps); }
  // Déclare un fichier source (vidéo, image, son) une seule fois.
  source(fichier) {
    if (!this.producteurs.has(fichier)) this.producteurs.set(fichier, `src${this.producteurs.size}`);
    return this.producteurs.get(fichier);
  }
  // Nouvelle piste : liste d'éléments { fichier, debut (s, dans le montage), entree (s, dans la source), duree (s) }.
  piste(nom, { audio = false, filtres = [] } = {}) {
    // Index 0 réservé à la piste de fond (noir, son muet) : la somme des sons s'y fait, les images s'y posent.
    const p = { nom, audio, elements: [], filtres, index: this.pistes.length + 1 };
    this.pistes.push(p);
    return p;
  }
  poser(piste, { fichier, debut, entree = 0, duree, filtres = [] }) {
    piste.elements.push({ id: this.source(fichier), debut: this.img(debut), entree: this.img(entree), n: Math.max(1, this.img(duree)), filtres });
  }
  // Volet entre deux pistes vidéo sur [debut, debut + duree] ; sortie = true : la piste b s'efface au profit de a.
  volet(a, b, debut, duree, { motif = "linear_x", douceur = 0.25, sortie = false } = {}) {
    const p = { mlt_service: "luma", a_track: a.index, b_track: b.index, resource: `${LUMAS}/${motif}.pgm`, softness: douceur };
    if (sortie) p.reverse = 1;
    this.transitions.push({ debut: this.img(debut), fin: this.img(debut + duree) - 1, p });
  }
  xml() {
    const total = Math.max(...this.pistes.flatMap((p) => p.elements.map((e) => e.debut + e.n)));
    const prod = [...this.producteurs].map(([f, id]) => `<producer id="${id}">${props({ resource: f })}</producer>`).join("\n");
    const listes = this.pistes.map((p) => {
      const els = [...p.elements].sort((x, y) => x.debut - y.debut);
      let t = 0, corps = "";
      for (const e of els) {
        if (e.debut < t) throw new Error(`Piste ${p.nom} : chevauchement à l'image ${e.debut}`);
        if (e.debut > t) corps += `<blank length="${e.debut - t}"/>`;
        const f = e.filtres.map((x) => `<filter>${props(x)}</filter>`).join("");
        corps += `<entry producer="${e.id}" in="${e.entree}" out="${e.entree + e.n - 1}">${f}</entry>`;
        t = e.debut + e.n;
      }
      const filtres = p.filtres.map((x) => `<filter>${props(x)}</filter>`).join("");
      // Une piste audio ne doit pas masquer l'image, une piste vidéo ne porte pas de son.
      return `<playlist id="${p.nom}">${corps}${filtres}</playlist>`;
    }).join("\n");
    const fond = `<producer id="fond">${props({ mlt_service: "color", resource: "#000000", length: total })}</producer><playlist id="Fond"><entry producer="fond" in="0" out="${total - 1}"/></playlist>`;
    const pistes = `<track producer="Fond"/>` + this.pistes.map((p) => `<track producer="${p.nom}"${p.audio ? ' hide="video"' : ' hide="audio"'}/>`).join("");
    const trans = this.transitions.map((t) => `<transition in="${t.debut}" out="${t.fin}">${props(t.p)}</transition>`).join("\n");
    // Chaque piste audio est additionnée à la piste 0 pendant tout le montage.
    const mix = this.pistes.filter((p) => p.audio).map((p) =>
      `<transition>${props({ mlt_service: "mix", a_track: 0, b_track: p.index, always_active: 1, sum: 1 })}</transition>`).join("\n");
    return `<?xml version="1.0" encoding="utf-8"?>
<mlt LC_NUMERIC="C" version="7.43.0" title="montage">
<profile description="HD 1080p ${this.fps} fps" width="${this.largeur}" height="${this.hauteur}" progressive="1" sample_aspect_num="1" sample_aspect_den="1" display_aspect_num="16" display_aspect_den="9" frame_rate_num="${this.fps}" frame_rate_den="1" colorspace="709"/>
${prod}
${fond}
${listes}
<tractor id="montage" in="0" out="${total - 1}"><multitrack>${pistes}</multitrack>
${trans}
${mix}
</tractor>
</mlt>
`;
  }
  ecrire(fichier) { writeFileSync(fichier, this.xml()); return fichier; }
}

// Volume animé (en dB) d'après des points [secondes, dB] : filtre « volume » de MLT, clés interpolées.
export function volumeAnime(points, fps = 30) {
  return { mlt_service: "volume", level: points.map(([s, db]) => `${Math.round(s * fps)}=${db.toFixed(2)}`).join(";") };
}
export const gain = (db) => ({ mlt_service: "volume", level: db });

// Rendu sans interface ; WAV + vidéo sans perte pour laisser le mastering à ffmpeg.
export function rendreMelt(projet, sortie, { video = true } = {}) {
  const args = [projet, "-consumer", `avformat:${sortie}`, "real_time=-1", "terminate_on_pause=1"];
  if (video) args.push("vcodec=libx264", "crf=10", "preset=medium", "pix_fmt=yuv420p", "acodec=pcm_s16le", "ar=48000", "ac=2", "f=matroska");
  execFileSync(MELT, args, { stdio: ["ignore", "ignore", "pipe"], maxBuffer: 1 << 26 });
  return sortie;
}
