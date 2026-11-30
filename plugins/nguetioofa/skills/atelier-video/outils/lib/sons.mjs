// Bruitages de montage synthétisés en Node, sans aucun échantillon (aucune licence) : souffle, pop, clic, montée, impact,
// scintillement, carillon de réussite. Chaque fonction rend un WAV stéréo 48 kHz 16 bits.
// Usage : import { ecrireSon, souffle, pop, … } from "file:///D:/Logiciels/atelier-video/lib/sons.mjs";
//         ecrireSon("whoosh.wav", souffle({ duree: 0.8 }));
import { writeFileSync } from "node:fs";

export const TAUX = 48000;

// Générateur pseudo-aléatoire reproductible (même son à chaque rendu).
function hasard(graine = 1) {
  let s = graine >>> 0 || 1;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296) * 2 - 1;
}

const tampon = (duree) => [new Float32Array(Math.ceil(duree * TAUX)), new Float32Array(Math.ceil(duree * TAUX))];

// Filtre passe-bande (biquad RBJ) dont la fréquence suit une fonction du temps.
function passeBande(entree, freq, q = 1.2) {
  const sortie = new Float32Array(entree.length);
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < entree.length; i++) {
    const w = 2 * Math.PI * Math.min(freq(i / TAUX), TAUX * 0.45) / TAUX, a = Math.sin(w) / (2 * q), c = Math.cos(w);
    const b0 = a, b2 = -a, a0 = 1 + a, a1 = -2 * c, a2 = 1 - a;
    const y = (b0 * entree[i] + b2 * x2 - a1 * y1 - a2 * y2) / a0;
    x2 = x1; x1 = entree[i]; y2 = y1; y1 = y;
    sortie[i] = y;
  }
  return sortie;
}

// Réverbération légère (quatre peignes en parallèle) : donne de l'air sans brouiller.
function reverbe([g, d], mix = 0.25, longueur = 1) {
  const retards = [1557, 1617, 1491, 1422].map((r) => Math.round(r * longueur));
  for (const canal of [g, d]) {
    const humide = new Float32Array(canal.length);
    for (const r of retards) {
      const ligne = new Float32Array(r); let p = 0;
      for (let i = 0; i < canal.length; i++) { const v = ligne[p]; humide[i] += v / 4; ligne[p] = canal[i] + v * 0.78; p = (p + 1) % r; }
    }
    for (let i = 0; i < canal.length; i++) canal[i] = canal[i] * (1 - mix) + humide[i] * mix * 1.6;
  }
  return [g, d];
}

// Fondu d'entrée et de sortie très court : jamais de clic à la coupe du tampon.
function fondus([g, d], entree = 0.003, sortie = 0.02) {
  const n = g.length, a = Math.round(entree * TAUX), b = Math.round(sortie * TAUX);
  for (let i = 0; i < n; i++) {
    const k = Math.min(1, i / Math.max(1, a), (n - 1 - i) / Math.max(1, b));
    g[i] *= k; d[i] *= k;
  }
  return [g, d];
}

// Ramène la crête à `crete` (0..1).
function normaliser([g, d], crete = 0.8) {
  let m = 1e-9;
  for (let i = 0; i < g.length; i++) m = Math.max(m, Math.abs(g[i]), Math.abs(d[i]));
  for (let i = 0; i < g.length; i++) { g[i] *= crete / m; d[i] *= crete / m; }
  return [g, d];
}

// Souffle (« whoosh ») : bruit filtré dont la bande monte puis redescend, qui traverse de gauche à droite.
export function souffle({ duree = 0.8, graine = 3, basse = 300, haute = 4200, sens = 1 } = {}) {
  const r = hasard(graine), n = Math.ceil(duree * TAUX);
  const bruit = Float32Array.from({ length: n }, r);
  const pic = 0.62 * duree;
  const f = passeBande(bruit, (t) => (t < pic ? basse + (haute - basse) * (t / pic) ** 2 : haute - (haute - basse) * 0.6 * ((t - pic) / (duree - pic))), 0.9);
  const [g, d] = tampon(duree);
  for (let i = 0; i < n; i++) {
    const t = i / TAUX, env = t < pic ? (t / pic) ** 2.2 : Math.exp(-(t - pic) * 9);
    const pan = 0.5 + 0.45 * sens * Math.tanh((t - pic) * 6);
    g[i] = f[i] * env * Math.cos(pan * Math.PI / 2); d[i] = f[i] * env * Math.sin(pan * Math.PI / 2);
  }
  return normaliser(fondus(reverbe([g, d], 0.18)), 0.7);
}

// Pop d'apparition (étiquette, encadré) : sinus qui chute vite, avec une attaque claire.
export function pop({ hauteur = 880, duree = 0.16 } = {}) {
  const [g, d] = tampon(duree + 0.25);
  let phase = 0;
  for (let i = 0; i < Math.ceil(duree * TAUX); i++) {
    const t = i / TAUX, f = hauteur * (0.45 + 0.55 * Math.exp(-t * 38));
    phase += 2 * Math.PI * f / TAUX;
    const v = Math.sin(phase) * Math.exp(-t * 26) + 0.25 * Math.sin(phase * 2) * Math.exp(-t * 60);
    g[i] = d[i] = v;
  }
  return normaliser(fondus(reverbe([g, d], 0.2, 0.6)), 0.6);
}

// Clic d'interface : petite impulsion de bruit et un sinus aigu très bref.
export function clic({ graine = 5 } = {}) {
  const r = hasard(graine), [g, d] = tampon(0.06);
  for (let i = 0; i < g.length; i++) {
    const t = i / TAUX;
    const v = r() * Math.exp(-t * 900) * 0.6 + Math.sin(2 * Math.PI * 2400 * t) * Math.exp(-t * 300) * 0.5;
    g[i] = d[i] = v;
  }
  return normaliser(fondus([g, d], 0.0005, 0.01), 0.5);
}

// Montée (« riser ») : bruit dont le filtre s'ouvre et un ton qui glisse vers l'aigu, en crescendo.
export function montee({ duree = 2, graine = 9, depart = 200, arrivee = 1600 } = {}) {
  const r = hasard(graine), n = Math.ceil(duree * TAUX);
  const bruit = Float32Array.from({ length: n }, r);
  const f = passeBande(bruit, (t) => 400 + 7000 * (t / duree) ** 2, 0.8);
  const [g, d] = tampon(duree);
  let p1 = 0, p2 = 0;
  for (let i = 0; i < n; i++) {
    const t = i / TAUX, x = t / duree, env = x ** 2.4;
    const freq = depart * (arrivee / depart) ** (x ** 1.6);
    p1 += 2 * Math.PI * freq / TAUX; p2 += 2 * Math.PI * freq * 1.005 / TAUX;
    const ton = (Math.sin(p1) + 0.5 * Math.sin(2 * p1)) * 0.25;
    g[i] = (f[i] * 0.9 + ton) * env; d[i] = (f[i] * 0.9 + (Math.sin(p2) + 0.5 * Math.sin(2 * p2)) * 0.25) * env;
  }
  return normaliser(fondus([g, d], 0.01, 0.004), 0.7);
}

// Impact : coup grave (sinus qui chute), corps de bruit filtré et longue queue réverbérée.
export function impact({ duree = 2.4, graine = 11, grave = 58 } = {}) {
  const r = hasard(graine), n = Math.ceil(duree * TAUX);
  const bruit = Float32Array.from({ length: n }, r);
  const corps = passeBande(bruit, (t) => 900 * Math.exp(-t * 3) + 120, 0.7);
  const [g, d] = tampon(duree);
  let phase = 0;
  for (let i = 0; i < n; i++) {
    const t = i / TAUX, f = grave * (0.6 + 0.9 * Math.exp(-t * 14));
    phase += 2 * Math.PI * f / TAUX;
    const v = Math.tanh(1.6 * Math.sin(phase)) * Math.exp(-t * 2.2) + corps[i] * Math.exp(-t * 7) * 1.4;
    g[i] = d[i] = v;
  }
  return normaliser(fondus(reverbe([g, d], 0.3, 1.6), 0.001, 0.3), 0.85);
}

// Scintillement (révélation du logo) : petites cloches aiguës en cascade, réparties dans l'espace.
export function scintillement({ duree = 1.8, graine = 13, notes = [1568, 1760, 2093, 2349, 2637, 3136] } = {}) {
  const r = hasard(graine), [g, d] = tampon(duree + 1);
  notes.forEach((f, k) => {
    const debut = Math.round((k * 0.07 + Math.abs(r()) * 0.03) * TAUX), pan = 0.5 + 0.4 * r();
    for (let i = 0; i + debut < g.length; i++) {
      const t = i / TAUX, v = (Math.sin(2 * Math.PI * f * t) + 0.3 * Math.sin(2 * Math.PI * f * 2.76 * t) * Math.exp(-t * 8)) * Math.exp(-t * 3.2) * 0.3;
      g[i + debut] += v * Math.cos(pan * Math.PI / 2); d[i + debut] += v * Math.sin(pan * Math.PI / 2);
    }
  });
  return normaliser(fondus(reverbe([g, d], 0.35, 1.3)), 0.55);
}

// Carillon de réussite (reçu prêt, bulletins émis) : deux notes de cloche, la seconde à la quinte.
export function carillon({ notes = [1318.5, 1975.5], ecart = 0.11 } = {}) {
  const [g, d] = tampon(1.8);
  notes.forEach((f, k) => {
    const debut = Math.round(k * ecart * TAUX);
    for (let i = 0; i + debut < g.length; i++) {
      const t = i / TAUX;
      const v = (Math.sin(2 * Math.PI * f * t) + 0.42 * Math.sin(2 * Math.PI * f * 2.0 * t) * Math.exp(-t * 4) +
        0.2 * Math.sin(2 * Math.PI * f * 3.01 * t) * Math.exp(-t * 9)) * Math.exp(-t * 3.6) * (1 - Math.exp(-t * 900));
      g[i + debut] += v * (k ? 0.45 : 0.55); d[i + debut] += v * (k ? 0.55 : 0.45);
    }
  });
  return normaliser(fondus(reverbe([g, d], 0.25)), 0.55);
}

// Oiseaux de l'aube : petites phrases de gazouillis (glissandos aigus vibrés), réparties dans l'espace, avec de l'air.
export function oiseaux({ duree = 6, graine = 23, densite = 1 } = {}) {
  const r = hasard(graine), [g, d] = tampon(duree);
  let t = 0.2 + Math.abs(r()) * 0.5;
  while (t < duree - 0.6) {
    const pan = 0.5 + 0.45 * r(), base = 2600 + Math.abs(r()) * 1800, n = 2 + Math.floor(Math.abs(r()) * 5), vol = 0.25 + Math.abs(r()) * 0.35;
    for (let k = 0; k < n; k++) {
      const debut = Math.round((t + k * (0.09 + Math.abs(r()) * 0.05)) * TAUX), long = Math.round((0.05 + Math.abs(r()) * 0.07) * TAUX);
      const montee = 0.6 + Math.abs(r()) * 0.9;
      let phase = 0;
      for (let i = 0; i < long && debut + i < g.length; i++) {
        const x = i / long, f = base * (1 + montee * (x - 0.3) * (k % 2 ? -0.6 : 1)) + 180 * Math.sin(2 * Math.PI * 38 * i / TAUX);
        phase += 2 * Math.PI * f / TAUX;
        const v = Math.sin(phase) * Math.sin(Math.PI * x) ** 1.5 * vol;
        g[debut + i] += v * Math.cos(pan * Math.PI / 2); d[debut + i] += v * Math.sin(pan * Math.PI / 2);
      }
    }
    t += (0.7 + Math.abs(r()) * 1.6) / densite;
  }
  return normaliser(fondus(reverbe([g, d], 0.35, 1.4), 0.3, 0.8), 0.5);
}

// Battement de cœur : « poum-poum » grave et feutré.
export function coeur({ graine = 29 } = {}) {
  const r = hasard(graine), [g, d] = tampon(1.0);
  for (const [debut, force] of [[0, 1], [0.19, 0.72]]) {
    const n0 = Math.round(debut * TAUX);
    let phase = 0;
    for (let i = 0; i < 0.22 * TAUX; i++) {
      const t = i / TAUX, f = 62 * (0.75 + 0.5 * Math.exp(-t * 30));
      phase += 2 * Math.PI * f / TAUX;
      const v = (Math.sin(phase) + 0.15 * r() * Math.exp(-t * 60)) * Math.exp(-t * 16) * (1 - Math.exp(-t * 400)) * force;
      g[n0 + i] += v; d[n0 + i] += v;
    }
  }
  return normaliser(fondus(reverbe([g, d], 0.15, 0.8)), 0.8);
}

// Déclencheur d'appareil photo : deux clics rapprochés (miroir puis obturateur) et un souffle de bruit très court.
export function declencheur({ graine = 31 } = {}) {
  const r = hasard(graine), [g, d] = tampon(0.25);
  for (const [debut, f] of [[0, 3200], [0.045, 2200]]) {
    const n0 = Math.round(debut * TAUX);
    for (let i = 0; i < 0.05 * TAUX; i++) {
      const t = i / TAUX, v = (r() * 0.7 * Math.exp(-t * 500) + Math.sin(2 * Math.PI * f * t) * 0.4 * Math.exp(-t * 260));
      g[n0 + i] += v; d[n0 + i] += v;
    }
  }
  return normaliser(fondus(reverbe([g, d], 0.12, 0.5), 0.0005, 0.02), 0.5);
}

// Écrit un tampon stéréo [g, d] en WAV 16 bits.
export function ecrireSon(fichier, [g, d]) {
  const n = g.length, buf = Buffer.alloc(44 + n * 4);
  buf.write("RIFF", 0); buf.writeUInt32LE(36 + n * 4, 4); buf.write("WAVEfmt ", 8);
  buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22); buf.writeUInt32LE(TAUX, 24);
  buf.writeUInt32LE(TAUX * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write("data", 36); buf.writeUInt32LE(n * 4, 40);
  for (let i = 0; i < n; i++) {
    buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, g[i])) * 32767), 44 + i * 4);
    buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, d[i])) * 32767), 46 + i * 4);
  }
  writeFileSync(fichier, buf);
  return fichier;
}
