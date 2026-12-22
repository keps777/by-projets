// Ce que l'application lit et écrit : le rapport d'un jour (calculé par le moteur des Rapports) et les fiches d'envoi.
import type { Langue } from '@core/rapport.ts';
import type { Jour } from '@core/types.ts';
import { croisadeConfiguree, suiviDuJour, totalSuivi } from '../../data/actions/croisade.ts';
import { blocCroisade, calculerPoints, contenuDuJour, texteDuRapport, type DonneesRapport, type PointPrepare } from '../../screens/rapports/calcul.ts';
import { marquerEnvoye } from '../../screens/rapports/donnees.ts';
import type { Vue } from '../../screens/rapports/periodes.ts';
import { ecrireFiche, fiches, lireFiche, PREFIXES } from '../commun/donnees.ts';
import type { Envoi, FicheEnvoi } from './logique.ts';

export interface Signature { nom: string; langue: Langue }

/** Le compte-rendu d'un jour, exactement comme l'export des Rapports le compose. */
export function compteRenduDuJour(prep: PointPrepare[], d: DonneesRapport, jour: Jour, selection: string[], s: Signature) {
  const points = calculerPoints(prep, d, jour, jour);
  const choisis = points.filter((p) => selection.includes(p.point.id));
  const croisade = blocCroisade(croisadeConfiguree(), jour, points, suiviDuJour(jour), totalSuivi(jour));
  const texte = texteDuRapport({ periode: { vue: 'jour', debut: jour, fin: jour }, nom: s.nom, langue: s.langue, croisade, points: choisis });
  return { jour, points, choisis, croisade, texte, contenu: contenuDuJour(jour, points, croisade) };
}
export type CompteRenduJour = ReturnType<typeof compteRenduDuJour>;

const PREFIXE_ENVOI = `${PREFIXES.rendu}envoi:`;
const etiquette = (vue: Vue, debut: Jour) => `${PREFIXE_ENVOI}${vue}:${debut}`;

export const envoisEnregistres = (): FicheEnvoi[] => fiches<FicheEnvoi>(PREFIXE_ENVOI).map((f) => f.valeur);

export function noterEnvoi(vue: Vue, debut: Jour, envoi: Envoi): void {
  const deja = lireFiche<FicheEnvoi>(etiquette(vue, debut))?.envois ?? [];
  ecrireFiche<FicheEnvoi>(etiquette(vue, debut), { vue, debut, envois: [...deja, envoi].slice(-5) });
}

/** Le jour est parti : marque « envoyé » des Rapports, et fiche de ce qui est parti, à qui. */
export function noterJourEnvoye(c: CompteRenduJour, destinataire: string, le = new Date().toISOString()): void {
  marquerEnvoye(c.jour, c.contenu);
  noterEnvoi('jour', c.jour, { le, destinataire, texte: c.texte });
}
