// « Méditer dans RDQD » depuis la Bible (spec §21, §38) : le passage choisi s'ouvre à l'écriture, sans rien perdre de la rencontre en cours.
import { nouvelId } from '@core/ids.ts';
import { chargerLivre, nomLivre } from '../../data/actions/bible.ts';
import { depuisDarby, versDarby } from '../ma-bible/noyau/numerotation.ts';
import { enCours } from './etat.svelte.ts';
import { blocDuVerset, citer, type Bloc } from './modele.ts';

export interface Passage { l: number; /** Chapitre et versets dans la numérotation de `version`. */ c: number; de: number; a: number; version: string }

/** Rend l'identifiant du passage ouvert dans la rencontre. */
export async function mediterPassage(p: Passage): Promise<string> {
  const version = enCours.b?.version ?? p.version;
  let { c, de, a } = p;
  if (version !== p.version) {
    const vers = (cc: number, v: number) => depuisDarby(version, p.l, ...versDarby(p.version, p.l, cc, v)[0]);
    const debut = vers(p.c, p.de), fin = vers(p.c, p.a);
    c = debut[0]; de = debut[1]; a = fin[0] === c ? fin[1] : debut[1];
  }
  const versets = (await chargerLivre(version, p.l))[c - 1] ?? [];
  if (!enCours.b) {
    enCours.demarrer({ lieu: { l: p.l, c, v: de } });
    enCours.changer({ version });
  } else enCours.poserSaisie();
  const b = enCours.b!;
  let bloc: Bloc | undefined = blocDuVerset(b.blocs, p.l, c, de);
  let blocs = b.blocs;
  if (!bloc) {
    // Le passage s'arrête avant un passage déjà noté plus loin.
    const borne = Math.min(versets.length, a, ...b.blocs.filter((x) => x.l === p.l && x.c === c && x.de > de).map((x) => x.de - 1));
    bloc = { id: nouvelId(), l: p.l, c, de, a: Math.max(de, borne), cite: citer(versets, de, Math.max(de, borne)), nb: versets.length, ...(version === 'kjv' ? { nom: nomLivre(p.l, version) } : {}), points: [] };
    blocs = [...blocs, bloc];
  }
  enCours.allerEtape(2);
  enCours.changer({ lecture: { l: p.l, c, v: de }, blocs, saisie: { bloc: bloc.id, texte: '', genre: 'point' } });
  return bloc.id;
}
