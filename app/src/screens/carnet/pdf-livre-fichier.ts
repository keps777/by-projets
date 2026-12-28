// Dessin du PDF d'un livre avec jsPDF (chargé seulement à l'export), à l'image de la liseuse : pages A5 à fond blanc par défaut (fond sombre en option), police à empattements, texte justifié avec
// retrait de première ligne et césure, « PAGE 1.2 » en capitales espacées, titre centré, signature en italique à droite, numéro de page en haut à gauche.
import type { jsPDF } from 'jspdf';
import { rgbDe, versWinAnsi, type ImagePdf } from '../fil/pdf-journee-fichier.ts';
import type { BlocNote, Segment } from './riche.ts';
import type { DocumentLivre, EntreeLivre } from './pdf-livre.ts';

const W = 148, H = 210, MX = 16, HAUT = 30, BAS = H - 18, UTILE = W - 2 * MX;
type Rvb = [number, number, number];
/** Deux fonds de page : blanc (par défaut, pour imprimer) et sombre (comme la liseuse). */
const PAPIER = { fond: [255, 255, 255], texte: [28, 26, 22], muet: [118, 113, 103], accent: [43, 98, 180], filet: [208, 203, 193] } as const;
const NUIT = { fond: [11, 12, 16], texte: [233, 228, 216], muet: [141, 136, 124], accent: [127, 166, 214], filet: [52, 54, 64] } as const;
let FOND: Rvb = [...PAPIER.fond], TEXTE: Rvb = [...PAPIER.texte], MUET: Rvb = [...PAPIER.muet], ACCENT: Rvb = [...PAPIER.accent], FILET: Rvb = [...PAPIER.filet];
function palette(sombre: boolean): void { const p = sombre ? NUIT : PAPIER; FOND = [...p.fond]; TEXTE = [...p.texte]; MUET = [...p.muet]; ACCENT = [...p.accent]; FILET = [...p.filet]; }
const CORPS = 14, INTERLIGNE = 8.2, RETRAIT = 7;
const LIGNES_PAR_PAGE_SOMMAIRE = 22;

type Style = 'normal' | 'bold' | 'italic' | 'bolditalic';
interface Run { t: string; style: Style }
type Mot = Run[];

class Page {
  y = HAUT;
  constructor(readonly d: jsPDF) {}
  nouvelle(): void { this.d.addPage(); this.fond(); this.y = HAUT; }
  fond(): void { this.d.setFillColor(...FOND); this.d.rect(0, 0, W, H, 'F'); }
  police(taille: number, style: Style = 'normal', couleur: Rvb = TEXTE): void { this.d.setFont('times', style); this.d.setFontSize(taille); this.d.setTextColor(...couleur); }
  /** Passe à la page suivante si `h` mm ne tiennent plus. */
  place(h: number): void { if (this.y + h > BAS) this.nouvelle(); }
  larg(t: string): number { return this.d.getTextWidth(versWinAnsi(t)); }
}

const styleDe = (s: Segment, gras: boolean): Style => ((gras || s.gras) && s.italique ? 'bolditalic' : gras || s.gras ? 'bold' : s.italique ? 'italic' : 'normal');
/** Segments → mots (suite d'extraits de style) : « Jé<b>sus</b> » reste un seul mot. */
function motsDe(segments: Segment[], gras: boolean, majuscules: boolean): (Mot | 'saut')[] {
  const res: (Mot | 'saut')[] = [];
  let enCours: Mot | null = null;
  const fin = () => { if (enCours?.length) res.push(enCours); enCours = null; };
  for (const s of segments) {
    const style = styleDe(s, gras);
    for (const [i, morceau] of s.texte.split('\n').entries()) {
      if (i > 0) { fin(); res.push('saut'); }
      const texte = versWinAnsi(majuscules ? morceau.toUpperCase() : morceau);
      for (const m of texte.split(/(\s+)/)) {
        if (!m) continue;
        if (/^\s+$/.test(m)) { fin(); continue; }
        (enCours ??= []).push({ t: m, style });
      }
    }
  }
  fin();
  return res;
}

const VOYELLE = /[aeiouyàâäéèêëîïôöùûüœæ]/i;
const DIGRAPHES = /^(ch|ph|th|gn|sh|qu|gu)$/i;
/** Points de césure possibles d'un mot français (au moins 3 lettres de chaque côté) : V-CV et VC-CV. */
function coupures(mot: string): number[] {
  const res: number[] = [];
  if (mot.length < 7 || /[^A-Za-zÀ-ÿœŒ’'-]/.test(mot)) return res;
  for (let i = 3; i <= mot.length - 3; i++) {
    const a = mot[i - 1], b = mot[i], c = mot[i + 1];
    if (VOYELLE.test(a) && !VOYELLE.test(b) && VOYELLE.test(c)) res.push(i);
    else if (!VOYELLE.test(a) && !VOYELLE.test(b) && VOYELLE.test(c) && VOYELLE.test(mot[i - 2] ?? '') && !DIGRAPHES.test(a + b)) res.push(i);
  }
  return res;
}

interface OptionsP { taille?: number; interligne?: number; couleur?: Rvb; gras?: boolean; majuscules?: boolean; x?: number; largeur?: number; aligne?: 'justifie' | 'gauche' | 'centre'; retrait?: number; apres?: number; italique?: boolean }

/** Écrit un paragraphe : retour à la ligne, césure, justification (sauf dernière ligne), changement de page au besoin. */
function paragraphe(g: Page, segments: Segment[], o: OptionsP = {}): void {
  const taille = o.taille ?? CORPS, inter = o.interligne ?? INTERLIGNE, x0 = o.x ?? MX, largeur = o.largeur ?? UTILE;
  const segs = o.italique ? segments.map((s) => ({ ...s, italique: true })) : segments;
  const mots = motsDe(segs, !!o.gras, !!o.majuscules);
  const lm = (m: Mot) => { let w = 0; for (const r of m) { g.d.setFont('times', r.style); w += g.d.getTextWidth(r.t); } return w; };
  g.police(taille, 'normal', o.couleur ?? TEXTE);
  const espace = g.d.getTextWidth(' ');
  type Ligne = { mots: Mot[]; dernier: boolean; retrait: number };
  const lignes: Ligne[] = [];
  let cur: Mot[] = [], w = 0, retrait = o.retrait ?? 0, premiere = true;
  const clore = (dernier: boolean) => { lignes.push({ mots: cur, dernier, retrait: premiere ? retrait : 0 }); premiere = false; cur = []; w = 0; };
  for (const m of mots) {
    if (m === 'saut') { clore(true); continue; }
    const largeurLigne = largeur - (lignes.length === 0 || premiere ? retrait : 0);
    let mot: Mot | null = m;
    while (mot) {
      const mw = lm(mot);
      const besoin = (cur.length ? espace : 0) + mw;
      if (w + besoin <= largeurLigne || !cur.length && mw <= largeurLigne) { w += besoin; cur.push(mot); mot = null; continue; }
      // Césure : le plus long début qui tient, avec un trait d'union (mots d'un seul style).
      if (mot.length === 1 && cur.length) {
        const texte: string = mot[0].t; const reste: number = largeurLigne - w - espace;
        let coupe = 0;
        for (const i of coupures(texte)) { g.d.setFont('times', mot[0].style); if (g.d.getTextWidth(texte.slice(0, i) + '-') <= reste) coupe = i; }
        if (coupe && reste > largeurLigne * 0.12) {
          cur.push([{ t: texte.slice(0, coupe) + '-', style: mot[0].style }]);
          clore(false);
          mot = [{ t: texte.slice(coupe), style: mot[0].style }];
          continue;
        }
      }
      if (!cur.length) { cur.push(mot); mot = null; continue; } // mot plus long que la ligne : on le laisse déborder
      clore(false);
    }
  }
  if (cur.length || !lignes.length) clore(true);
  for (const l of lignes) {
    if (!l.mots.length) { g.y += inter; continue; }
    g.place(inter);
    const base = g.y + taille * 0.3527 * 0.8;
    const largeurLigne = largeur - l.retrait;
    const somme = l.mots.reduce((t, m) => t + lm(m), 0);
    const trous = l.mots.length - 1;
    let ecart = espace;
    if (o.aligne === 'centre') { /* centré : écarts normaux */ }
    else if ((o.aligne ?? 'justifie') === 'justifie' && !l.dernier && trous > 0) ecart = Math.min((largeurLigne - somme) / trous, espace * 3.2);
    const total = somme + trous * ecart;
    let cx = o.aligne === 'centre' ? x0 + (largeur - total) / 2 : x0 + l.retrait;
    for (const m of l.mots) {
      for (const r of m) { g.d.setFont('times', r.style); g.d.setFontSize(taille); g.d.setTextColor(...(o.couleur ?? TEXTE)); g.d.text(r.t, cx, base); cx += g.d.getTextWidth(r.t); }
      cx += ecart;
    }
    g.y += inter;
  }
  g.y += o.apres ?? 0;
}

function bloc(g: Page, b: BlocNote, images: Map<string, ImagePdf>): void {
  switch (b.type) {
    case 'h1': g.y += 3; paragraphe(g, b.segments, { taille: 18, interligne: 9, gras: true, majuscules: true, aligne: 'centre', apres: 8 }); break;
    case 'h2': g.y += 3; paragraphe(g, b.segments, { taille: 15.5, interligne: 8.6, gras: true, aligne: 'centre', apres: 4 }); break;
    case 'h3': g.y += 2; paragraphe(g, b.segments, { taille: 14.5, interligne: 8.2, gras: true, aligne: 'gauche', apres: 2 }); break;
    case 'p': paragraphe(g, b.segments, { retrait: RETRAIT }); break;
    case 'citation': {
      g.y += 1.5; const y0 = g.y;
      paragraphe(g, b.segments, { x: MX + 8, largeur: UTILE - 8, italique: true, couleur: MUET, taille: 13, interligne: 7.4, apres: 1.5 });
      g.d.setDrawColor(...FILET); g.d.setLineWidth(0.7); g.d.line(MX + 3, y0, MX + 3, g.y - 1.5);
      g.y += 1; break;
    }
    case 'liste': {
      let n = 0;
      for (const it of b.items) {
        const dx = 6 + it.niveau * 6;
        g.place(INTERLIGNE);
        g.police(CORPS, 'normal'); g.d.text(b.ordonnee ? `${++n}.` : '•', MX + dx - 5, g.y + CORPS * 0.3527 * 0.8);
        paragraphe(g, it.segments, { x: MX + dx, largeur: UTILE - dx, aligne: 'gauche' });
      }
      g.y += 2; break;
    }
    case 'sep': g.place(10); g.d.setDrawColor(...FILET); g.d.setLineWidth(0.3); g.d.line(W / 2 - 10, g.y + 4, W / 2 + 10, g.y + 4); g.y += 9; break;
    case 'media': {
      const im = b.media === 'image' ? images.get(b.id) : undefined;
      if (im) {
        const ratio = im.hauteur / im.largeur;
        let w = UTILE, h = w * ratio;
        if (h > 110) { h = 110; w = h / ratio; }
        g.place(h + 6);
        g.d.addImage(im.donnees, 'JPEG', MX + (UTILE - w) / 2, g.y + 2, w, h);
        g.y += h + 6;
      } else {
        g.place(8); g.police(10, 'italic', MUET);
        g.d.text(b.media === 'video' ? '[Vidéo — à voir dans l’application]' : '[Image indisponible]', W / 2, g.y + 4, { align: 'center' });
        g.y += 8;
      }
      break;
    }
  }
}

/** Une passe de dessin : rend le document et le numéro de page de chaque entrée (le sommaire en a besoin avant d'être écrit). */
async function dessiner(doc: DocumentLivre, images: Map<string, ImagePdf>, numeros: Map<string, number> | null, sombre: boolean) {
  palette(sombre);
  const { jsPDF: PDF } = await import('jspdf');
  const d = new PDF({ unit: 'mm', format: 'a5', orientation: 'portrait', compress: true });
  d.setProperties({ title: versWinAnsi(doc.titre), subject: 'Livre Luther Life', creator: 'Luther Life' });
  const g = new Page(d);
  const pages = new Map<string, number>();
  const couleur = rgbDe(doc.couleur);
  const bas: Rvb = [Math.round(couleur[0] * 0.5), Math.round(couleur[1] * 0.5), Math.round(couleur[2] * 0.5)];

  // Couverture (centrée dans la page sans la reliure de 9 mm)
  const CX = (W + 9) / 2;
  d.setFillColor(...bas); d.rect(0, 0, W, H, 'F');
  d.setFillColor(...couleur); d.rect(0, 0, W, H * 0.72, 'F');
  d.setFillColor(255, 255, 255); d.setGState(new (d as unknown as { GState: new (o: object) => object }).GState({ opacity: 0.18 })); d.rect(0, 0, 9, H, 'F'); d.setGState(new (d as unknown as { GState: new (o: object) => object }).GState({ opacity: 1 }));
  d.setDrawColor(255, 255, 255); d.setLineWidth(0.3); d.setGState(new (d as unknown as { GState: new (o: object) => object }).GState({ opacity: 0.35 })); d.rect(16, 9, W - 25, H * 0.72 - 18, 'S'); d.setGState(new (d as unknown as { GState: new (o: object) => object }).GState({ opacity: 1 }));
  g.police(25, 'bolditalic', [255, 255, 255]);
  const titre = d.splitTextToSize(versWinAnsi(doc.titre), W - 56) as string[];
  const y0 = H * 0.36 - (titre.length * 10.5) / 2;
  titre.slice(0, 6).forEach((t, i) => d.text(t, CX, y0 + i * 10.5, { align: 'center' }));
  d.setFillColor(255, 255, 255); d.rect(CX - 14, y0 + titre.length * 10.5 + 1, 28, 0.7, 'F');
  g.police(9.5, 'normal', [255, 255, 255]);
  if (doc.theme) d.text(versWinAnsi(doc.theme.toUpperCase()), CX, H * 0.72 - 16, { align: 'center', charSpace: 1.4 });
  g.police(9.5, 'normal', [235, 235, 235]);
  d.text(versWinAnsi(doc.mot ? `${doc.chapitres} ${doc.mot[doc.chapitres > 1 ? 1 : 0]}` : `${doc.chapitres} chapitre${doc.chapitres > 1 ? 's' : ''} · ${doc.pages} page${doc.pages > 1 ? 's' : ''}`), CX, H * 0.72 + 18, { align: 'center' });
  if (doc.auteur) { g.police(14, 'normal', [255, 255, 255]); d.text(versWinAnsi(doc.auteur), CX, H - 24, { align: 'center', charSpace: 0.8 }); }

  // Sommaire (pages réservées : leur nombre ne dépend que du nombre d'entrées)
  const nbSommaire = Math.max(1, Math.ceil(doc.entrees.length / LIGNES_PAR_PAGE_SOMMAIRE));
  for (let p = 0; p < nbSommaire; p++) {
    g.nouvelle();
    if (p === 0) { g.police(19, 'bold'); d.text('Table des matières', MX, g.y + 4); g.y += 14; }
    doc.entrees.slice(p * LIGNES_PAR_PAGE_SOMMAIRE, (p + 1) * LIGNES_PAR_PAGE_SOMMAIRE).forEach((e) => {
      const x = MX + e.niveau * 7;
      g.police(e.niveau ? 10.5 : 11.5, e.niveau ? 'normal' : 'bold', e.niveau ? MUET : TEXTE);
      d.text(e.numero, x, g.y + 4);
      const lib = (d.splitTextToSize(versWinAnsi(e.titre), UTILE - 30 - e.niveau * 7) as string[])[0] ?? '';
      d.text(lib, x + 11, g.y + 4);
      d.text(String(numeros?.get(e.id) ?? ''), MX + UTILE, g.y + 4, { align: 'right' });
      d.setDrawColor(...FILET); d.setLineWidth(0.2); d.setLineDashPattern([0.5, 1.1], 0);
      d.line(x + 12 + d.getTextWidth(lib), g.y + 3.6, MX + UTILE - 8, g.y + 3.6);
      d.setLineDashPattern([], 0);
      g.y += 8;
    });
  }

  // Chapitres et pages
  const ecrire = (e: EntreeLivre) => {
    g.nouvelle();
    pages.set(e.id, d.getCurrentPageInfo().pageNumber);
    const etiquette = `${doc.mot && !e.conteneur && !e.niveau ? doc.mot[0].toUpperCase() : e.conteneur ? (e.niveau ? 'PARTIE' : 'CHAPITRE') : e.niveau ? 'PAGE' : 'CHAPITRE'} ${e.numero}`;
    if (e.conteneur) {
      g.police(9, 'normal', ACCENT); d.text(etiquette, W / 2, H / 2 - 18, { align: 'center', charSpace: 1.8 });
      g.police(22, 'bold');
      const t = d.splitTextToSize(versWinAnsi(e.titre.toUpperCase()), UTILE - 6) as string[];
      t.slice(0, 5).forEach((l, i) => d.text(l, W / 2, H / 2 + i * 10, { align: 'center' }));
      d.setFillColor(...ACCENT); d.rect(W / 2 - 9, H / 2 + Math.min(t.length, 5) * 10 + 2, 18, 0.7, 'F');
      return;
    }
    g.police(8.5, 'normal', ACCENT); d.text(etiquette, W / 2, HAUT - 4, { align: 'center', charSpace: 1.8 });
    g.y = HAUT + 4;
    for (const b of e.blocs) bloc(g, b, images);
    if (e.signature) {
      g.y += 5; g.place(9);
      g.police(12, 'italic', MUET);
      d.text(versWinAnsi(e.signature), MX + UTILE, g.y + 3, { align: 'right' });
      g.y += 6;
    }
  };
  doc.entrees.forEach(ecrire);

  // Numéro de page en haut à gauche, en italique (pas sur la couverture)
  const n = d.getNumberOfPages();
  for (let i = 2; i <= n; i++) { d.setPage(i); g.police(11, 'italic', MUET); d.text(String(i), MX, 18); }
  return { d, pages };
}

/** Le livre en PDF : deux passes (la première donne les numéros de page du sommaire). */
export async function genererPdfLivre(doc: DocumentLivre, images: Map<string, ImagePdf> = new Map(), sombre = false): Promise<Blob> {
  const premiere = await dessiner(doc, images, null, sombre);
  const { d } = await dessiner(doc, images, premiere.pages, sombre);
  return d.output('blob');
}
