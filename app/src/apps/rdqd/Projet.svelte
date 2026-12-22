<script lang="ts">
  import { LIVRES } from '@core/bible.ts';
  import { routeur } from '../../routeur.svelte.ts';
  import { aujourdhui } from '../../data/temps.svelte.ts';
  import Coque from '../commun/Coque.svelte';
  import { enCours, enregistrerProjet, projets, rencontres, supprimerProjet } from './etat.svelte.ts';
  import { avancee, chercher, proposer, zones } from './suite.ts';
  import { titreRefs, nbPoints } from './modele.ts';
  import { jourMois } from './dates.ts';
  import { duree } from './texte.ts';

  let { id }: { id: string } = $props();
  const tout = $derived(rencontres());
  const p = $derived(projets().find((x) => x.id === id));
  const a = $derived(p ? avancee(p, tout, aujourdhui()) : null);
  const miennes = $derived(p ? chercher(tout.filter((r) => r.jour >= p.cree && (r.projet === p.id || (p.genre === 'livre' && r.blocs.some((b) => b.l === p.livre)))), '') : []);
  const toutesZones = $derived(zones(tout));
  let confirme = $state(false);

  const lieu = $derived(p?.genre === 'livre' ? a?.position ?? null : proposer(tout, projets()).lieu);
  function mediter() {
    if (!p) return;
    enCours.demarrer({ lieu: lieu ?? { l: p.livre ?? 42, c: 1, v: 1 }, projet: p.id });
    routeur.aller('/rdqd/rencontre');
  }
  function effacer() { supprimerProjet(id); routeur.aller('/rdqd', true); }
  const fin = $derived(a?.fin ? `${jourMois(a.fin)} ${a.fin.slice(0, 4)}` : null);
</script>

{#if !p || !a}
  <Coque titre="Introuvable." retour="/rdqd" action={{ label: 'Accueil', onclick: () => routeur.aller('/rdqd', true) }}>
    <p class="discret">Ce projet n’existe plus.</p>
  </Coque>
{:else}
  <Coque titre={p.nom} surtitre={p.genre === 'livre' ? 'Projet · un livre' : 'Projet · un thème'} retour="/rdqd"
    action={{ label: enCours.b ? 'Reprendre la rencontre' : p.genre === 'livre' && lieu ? `Méditer ${p.nom} ${lieu.c}` : 'Méditer', onclick: mediter }}
    secondaire={{ label: p.suspendu ? 'Reprendre le projet' : 'Mettre en pause', onclick: () => enregistrerProjet({ ...p, suspendu: !p.suspendu }) }}>
    <p class="grand">{p.genre === 'theme' ? `${a.faits} rencontre${a.faits > 1 ? 's' : ''} sur ${a.total}` : `${a.faits} chapitre${a.faits > 1 ? 's' : ''} sur ${a.total}`}</p>
    <p class="discret">
      {#if p.suspendu}En pause. Reprends quand tu veux.
      {:else if !fin}Terminé. Gloire à Dieu.
      {:else if p.genre === 'livre'}{p.rythme} chapitre{p.rythme > 1 ? 's' : ''} par rencontre, du lundi au vendredi : fin le {fin}.
      {:else}Une rencontre par jour de semaine : fin le {fin}.{/if}
    </p>

    {#if p.genre === 'livre'}
      <div class="grille">
        {#each { length: LIVRES[p.livre ?? 0].chapitres } as _, i (i)}
          <a href={`/rdqd/bible?t=${(p.livre ?? 0) >= 39 ? 1 : 0}&l=${p.livre}&c=${i + 1}`} class:plein={a.chapitres.has(i + 1)} class:ici={a.position?.c === i + 1}
            aria-label={`Chapitre ${i + 1}${a.chapitres.has(i + 1) ? ', médité' : toutesZones.has(`${p.livre}.${i + 1}`) ? ', déjà médité avant' : ''}`}>{i + 1}</a>
        {/each}
      </div>
    {/if}

    <h2>Rencontres</h2>
    <div class="filets">
      {#each miennes as r (r.id)}
        <a class="rang" href={`/rdqd/page/${r.id}`}><span>{titreRefs(r.blocs) || 'Page libre'}<small>{jourMois(r.jour)}{r.secondes ? ` · ${duree(r.secondes)}` : ''}</small></span><span class="discret">{nbPoints(r.blocs)} pt</span></a>
      {:else}
        <p class="discret">Aucune pour l’instant.</p>
      {/each}
    </div>

    <div class="efface">
      {#if confirme}
        <p>Supprimer ce projet ? Tes rencontres restent dans le cahier.</p>
        <button type="button" class="lien rouge" onclick={effacer}>Oui, supprimer</button>
        <button type="button" class="lien" onclick={() => (confirme = false)}>Garder</button>
      {:else}
        <button type="button" class="lien gris" onclick={() => (confirme = true)}>Supprimer le projet</button>
      {/if}
    </div>
  </Coque>
{/if}

<style>
  .grand { font-family: var(--serif); font-size: 28px; }
  .grille { display: grid; grid-template-columns: repeat(auto-fill, minmax(44px, 1fr)); gap: 6px; margin: 18px 0; }
  .grille a { min-height: 44px; display: flex; align-items: center; justify-content: center; border: 1px solid var(--trait); border-radius: 10px; text-decoration: none; color: var(--encre); font-size: 15px; box-sizing: border-box; }
  .grille a.plein { background: var(--encre); border-color: var(--encre); color: var(--papier); }
  .grille a.ici { border: 2.5px solid var(--rouge); }
  h2 { font-size: 22px; margin: 22px 0 4px; padding-bottom: 6px; border-bottom: 1px solid var(--encre); }
  .rang { text-decoration: none; color: var(--encre); }
  .rang small { display: block; color: var(--gris); font-size: 13px; }
  .efface { margin-top: 26px; display: flex; flex-wrap: wrap; gap: 4px 20px; align-items: center; }
  .lien { min-height: 44px; }
  .rouge { color: var(--rouge); }
</style>
