// Les feuilles de saisie du lien « Codisciple ».
import { lundiDe } from '@core/dates.ts';
import { nouvelId } from '@core/ids.ts';
import { aujourdhui } from '../../../../data/temps.svelte.ts';
import type { Saisir } from '../../composants/feuillet.ts';
import { defis, sujets } from '../../depot.ts';
import { DEFIS, PRIERE } from '../../propositions.ts';
import type { Defi, Sujet } from '../../liens-modele.ts';

const entier = (v: string, repli: number) => Math.max(repli, Math.min(99, Math.round(Number(v)) || repli));

/** Le défi d'une semaine (identifié par son lundi) ; `texte` : une idée déjà choisie. */
export function saisirDefi(nom: string, d: Defi | undefined, texte = ''): Saisir {
  const auj = aujourdhui();
  return {
    titre: d ? 'Changer le défi' : 'Le défi de la semaine', idees: DEFIS,
    champs: [
      { cle: 'texte', label: 'Notre défi', valeur: texte || d?.texte },
      { cle: 'cible', label: 'Combien de fois chacun', type: 'nombre', valeur: String(d?.cible ?? 1) },
      ...(d ? [{ cle: 'moi', label: 'Ma part faite', type: 'nombre' as const, valeur: String(d.moi) }, { cle: 'lui', label: `La part ${nom} (je la note)`, type: 'nombre' as const, valeur: String(d.lui) }] : [])
    ],
    garder: (v) => {
      const cible = entier(v.cible, 1);
      const moi = Math.min(cible, entier(v.moi ?? '0', 0)), lui = Math.min(cible, entier(v.lui ?? '0', 0));
      defis.garder({ id: d?.id ?? lundiDe(auj), texte: v.texte, cible, moi, lui, releve: moi >= cible ? d?.releve ?? auj : undefined });
    },
    retirer: d && (() => defis.retirer(d.id))
  };
}

export function saisirSujet(pour: Sujet['pour'], s?: Sujet): Saisir {
  const auj = aujourdhui();
  return {
    titre: s ? 'Ce sujet' : pour === 'eux' ? 'Un sujet pour lui' : 'Un sujet pour moi',
    idees: !s && pour === 'eux' ? PRIERE.codisciple : undefined,
    champs: [{ cle: 'texte', label: 'Le sujet', valeur: s?.texte }],
    garder: (v) => sujets.garder(s ? { ...s, texte: v.texte } : { id: nouvelId(), texte: v.texte, pour, cree: auj, porte: [] }),
    retirer: s && (() => sujets.retirer(s.id)),
    autres: s && [{ nom: s.exauce ? 'Remettre dans la prière' : 'Marquer exaucé', faire: () => sujets.garder({ ...s, exauce: s.exauce ? undefined : auj }) }]
  };
}
