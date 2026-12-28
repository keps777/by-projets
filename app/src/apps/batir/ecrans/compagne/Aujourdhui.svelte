<script lang="ts">
  // Aujourd'hui, en pensant à elle : prier, mes deux livres, l'homme que je deviens, mes lettres.
  import Coque from '../../../commun/Coque.svelte';
  import { aujourdhui } from '../../../../data/temps.svelte.ts';
  import Aussi from '../../composants/Aussi.svelte';
  import Feuillet from '../../composants/Feuillet.svelte';
  import type { Saisir } from '../../composants/feuillet.ts';
  import Prie from '../../composants/Prie.svelte';
  import { cibleEnMots, delaiEnMots, DEUX_LIVRES, PAGES_DU_LIVRE, pagesDuJour, parDomaine } from '../../compagne.ts';
  import { buts, ecrirePage, lettres, livre, mariage } from '../../depot.ts';
  import { surtitreDe } from '../../liens.ts';
  import { jourEnMots, nomDe, pluriel } from '../../logique.ts';
  import { base, prenom } from '../../magasin.ts';
  import { onglets } from '../../onglets.ts';
  import { saisirCible, saisirLettre, saisirPage } from './saisies.ts';

  const auj = $derived(aujourdhui());
  const cible = $derived(mariage().cible);
  const livres = $derived(DEUX_LIVRES.map((l) => ({ ...l, etat: livre(l.id) })));
  const pages = $derived(livres.reduce((t, l) => t + pagesDuJour(l.etat, auj), 0));
  const barres = $derived(parDomaine(buts.tous()));
  const ecrites = $derived(lettres.tous().sort((a, b) => b.jour.localeCompare(a.jour)));
  let saisie = $state<Saisir | null>(null), liste = $state(false);
</script>

<Coque relief surtitre={surtitreDe('compagne')} titre={`${nomDe(prenom())} et Moi`} retour="/batir" onglets={onglets('')}>
  <button type="button" class="lien gris bt-intro" onclick={() => (saisie = saisirCible())}>
    {cible ? `Mariage visé en ${cibleEnMots(cible)} · ${delaiEnMots(cible, auj)}` : 'Choisir la date visée pour le mariage'}
  </button>

  <Prie genre="compagne" />

  <section class="epaisse" aria-label="Mes deux livres">
    <p class="rubrique">Mes deux livres{pages ? ` · ${pluriel(pages, 'page')} aujourd’hui` : ''}</p>
    {#each livres as l (l.id)}
      <div class="bt-livre">
        <button type="button" class="bt-ouvrir" onclick={() => (saisie = saisirPage(l.id))}>
          <strong>{l.titre}</strong>
          <span class="bt-mesure"><span class="bt-barre"><i style:width={`${l.etat?.page ?? 0}%`}></i></span><span class="bt-fin">{l.etat ? `page ${l.etat.page}/${PAGES_DU_LIVRE}` : 'noter ma page'}</span></span>
        </button>
        <button type="button" class="bt-plus" aria-label={`Une page de plus : ${l.titre}`} disabled={(l.etat?.page ?? 0) >= PAGES_DU_LIVRE} onclick={() => ecrirePage(l.id, (l.etat?.page ?? 0) + 1)}>+1</button>
      </div>
    {/each}
  </section>

  <section class="epaisse" aria-label="L’homme que je deviens">
    <p class="rubrique">L’homme que je deviens</p>
    {#each barres as b (b.domaine)}
      <div class="bt-mesure"><span class="bt-nom">{b.domaine}</span><span class="bt-barre"><i style:width={`${(100 * b.faits) / b.total}%`}></i></span><span class="bt-fin">{b.faits}/{b.total}</span></div>
    {/each}
    {#if !barres.length}<p class="discret vide-ligne">Aucun but pour l’instant.</p>{/if}
    <a class="bt-ajout" href={`${base()}/preparer`}>{barres.length ? 'Voir mes buts' : 'Définir mes buts'}</a>
  </section>

  <section class="epaisse" aria-label="Lettres pour elle">
    <div class="ligne-carte">
      <span class="pastille" aria-hidden="true">✉</span>
      <button type="button" class="corps bt-nu" disabled={!ecrites.length} aria-expanded={liste} onclick={() => (liste = !liste)}>
        <strong>Lettres pour elle</strong><small>{ecrites.length ? `${pluriel(ecrites.length, 'écrite')} · à lui donner le jour venu` : 'Aucune pour l’instant'}</small>
      </button>
      <button type="button" class="lien" onclick={() => (saisie = saisirLettre())}>Écrire</button>
    </div>
    {#if liste}
      {#each ecrites as l (l.id)}<button type="button" class="bt-ajout bt-lettre" onclick={() => (saisie = saisirLettre(l))}>{jourEnMots(l.jour, auj)} · {l.texte}</button>{/each}
    {/if}
  </section>

  <Aussi />
</Coque>

<Feuillet {saisie} onfermer={() => (saisie = null)} />

<style>
  .bt-intro { display: block; font-size: 14px; }
  .bt-livre { display: flex; align-items: center; gap: 10px; padding: 6px 0; }
  .bt-livre + .bt-livre { border-top: 1px solid var(--trait); }
  .bt-ouvrir { flex: 1; min-width: 0; padding: 0; border: 0; background: none; color: var(--encre); text-align: left; cursor: pointer; }
  .bt-ouvrir strong { display: block; font-size: 15px; font-weight: 500; line-height: 1.35; }
  .bt-ouvrir .bt-mesure { margin: 8px 0 0; }
  .bt-plus { flex: none; min-width: 44px; min-height: 44px; border: 1px solid var(--r-bord); border-radius: 12px; background: var(--r-touche); color: var(--encre); font: 600 13px var(--sans); box-shadow: 0 4px 0 var(--r-tranche); cursor: pointer; }
  .bt-plus:disabled { opacity: 0.35; }
  .bt-ouvrir .bt-barre { display: block; }
  a.bt-ajout { display: flex; align-items: center; text-decoration: none; box-sizing: border-box; }
  .bt-nu { padding: 0; border: 0; background: none; color: var(--encre); text-align: left; cursor: pointer; }
  .bt-nu:disabled { cursor: default; }
  .bt-lettre { display: block; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; margin-top: 8px; }
</style>
