<script lang="ts">
  // Un projet, en chemin : où j'en suis, la fin prévue, ses rencontres ; pause et suppression (spec §21).
  import { LIVRES } from '@core/bible.ts';
  import { routeur } from '../../routeur.svelte.ts';
  import { aujourdhui } from '../../data/temps.svelte.ts';
  import Coque from '../commun/Coque.svelte';
  import Chemin from './Chemin.svelte';
  import Entete from './Entete.svelte';
  import Entree from './Entree.svelte';
  import { onglets } from './onglets.ts';
  import { enCours, enregistrerProjet, projets, rencontres, supprimerProjet } from './etat.svelte.ts';
  import { avancee, chercher, proposer, zones } from './suite.ts';
  import { titreRefs, nbPoints } from './modele.ts';
  import { jourSemaineMois } from './dates.ts';
  import { dureeLisible } from './vue.ts';
  import { JALONS } from './chemin.ts';

  let { id }: { id: string } = $props();
  const tout = $derived(rencontres());
  const p = $derived(projets().find((x) => x.id === id));
  const a = $derived(p ? avancee(p, tout, aujourdhui()) : null);
  const miennes = $derived(p ? chercher(tout.filter((r) => r.jour >= p.cree && (r.projet === p.id || (p.genre === 'livre' && r.blocs.some((b) => b.l === p.livre)))), '') : []);
  const dejaAvant = $derived(zones(tout));
  let confirme = $state(false);

  const lieu = $derived(p?.genre === 'livre' ? a?.position ?? null : proposer(tout, projets()).lieu);
  function mediter() {
    if (!p) return;
    if (!enCours.b) enCours.demarrer({ lieu: lieu ?? { l: p.livre ?? 42, c: 1, v: 1 }, projet: p.id });
    routeur.aller('/rdqd/rencontre');
  }
  function effacer() { supprimerProjet(id); routeur.aller('/rdqd/projets', true); }

  const stations = $derived(!a || !p ? 0 : p.genre === 'livre' ? a.total : Math.max(a.total, a.faits));
  const faites = $derived(!a || !p ? new Set<number>() : p.genre === 'livre' ? (a.position ? a.chapitres : new Set(Array.from({ length: a.total }, (_, i) => i + 1))) : new Set(Array.from({ length: a.faits }, (_, i) => i + 1)));
  const ici = $derived(!a || !p ? null : p.genre === 'livre' ? a.position?.c ?? null : a.faits < a.total ? a.faits + 1 : null);
  const label = (k: number) => (p?.genre === 'livre' ? `Chapitre ${k}${faites.has(k) ? ', médité' : dejaAvant.has(`${p.livre}.${k}`) ? ', déjà médité avant' : ''}${k === ici ? ', tu es ici' : ''}` : `Rencontre ${k}${faites.has(k) ? ', faite' : ''}`);
  const rythme = $derived(!p ? '' : p.genre === 'livre' ? `${p.rythme} chapitre${p.rythme > 1 ? 's' : ''} par rencontre` : 'Une rencontre par jour de semaine');
  const annee = $derived(a?.fin && a.fin.slice(0, 4) !== aujourdhui().slice(0, 4) ? ` ${a.fin.slice(0, 4)}` : '');
</script>

{#if !p || !a}
  <Coque titre="Introuvable" retour="/rdqd/projets" action={{ label: 'Mes projets', onclick: () => routeur.aller('/rdqd/projets', true) }}>
    <p class="discret">Ce projet n’existe plus.</p>
  </Coque>
{:else}
  <Coque titre={p.nom} onglets={onglets('projets')}
    action={{ label: enCours.b ? 'Reprendre la rencontre' : p.genre === 'livre' && lieu ? `Continuer au chapitre ${lieu.c}` : 'Méditer', onclick: mediter }}>
    <Entete retour="Projets" repli="/rdqd/projets" surtitre={rythme} titre={p.nom} />
    <p class="discret compte">{p.genre === 'theme' ? `${a.faits} rencontre${a.faits > 1 ? 's' : ''} sur ${a.total}` : `${a.faits} chapitre${a.faits > 1 ? 's' : ''} sur ${a.total}`}</p>
    <Chemin n={stations} faits={faites} {ici} {label} jalons={p.genre === 'livre' ? JALONS[p.livre ?? 0] : undefined}
      lien={p.genre === 'livre' ? (k) => `/rdqd/livre/${p.livre}?c=${k}` : undefined} />

    <section class="r-carte fin">
      {#if p.suspendu}<p class="quand">En pause</p><p class="discret">Reprends quand tu veux.</p>
      {:else if !a.fin}<p class="quand">Terminé</p><p class="discret">Gloire à Dieu.</p>
      {:else}<p class="discret">Fin prévue, du lundi au vendredi</p><p class="quand">{jourSemaineMois(a.fin).replace(/^./, (x) => x.toUpperCase())}{annee}</p>{/if}
    </section>
    <div class="gestes">
      <button type="button" onclick={() => enregistrerProjet({ ...p, suspendu: !p.suspendu })}>{p.suspendu ? '▶ Reprendre le projet' : '❚❚ Mettre en pause'}</button>
      <button type="button" onclick={() => (confirme = true)}>Supprimer</button>
    </div>
    {#if confirme}
      <div class="efface">
        <p>Supprimer ce projet ? Tes rencontres restent dans le cahier.</p>
        <button type="button" class="lien rouge" onclick={effacer}>Oui, supprimer</button>
        <button type="button" class="lien" onclick={() => (confirme = false)}>Garder</button>
      </div>
    {/if}

    {#if miennes.length}
      <p class="rubrique intercalaire">Rencontres{p.genre === 'livre' ? ` · ${LIVRES[p.livre ?? 0].nom}` : ''}</p>
      <div class="liste">
        {#each miennes as r (r.id)}
          <Entree href={`/rdqd/page/${r.id}`} jour={r.jour} titre={titreRefs(r.blocs) || 'Page libre'} sous={`${nbPoints(r.blocs)} point${nbPoints(r.blocs) > 1 ? 's' : ''}`} droite={r.secondes ? dureeLisible(r.secondes) : ''} />
        {/each}
      </div>
    {/if}
  </Coque>
{/if}

<style>
  .compte { margin: -10px 0 6px; }
  .fin { padding: 16px 20px; margin-top: 16px; }
  .quand { font-family: var(--serif); font-size: 30px; line-height: 1.2; margin-top: 4px; }
  .gestes { display: flex; justify-content: center; gap: 36px; margin-top: 8px; }
  .gestes button { min-height: 44px; background: none; border: 0; font-size: 14px; color: var(--gris); }
  .efface { display: flex; flex-wrap: wrap; gap: 4px 20px; align-items: center; justify-content: center; text-align: center; }
  .efface p { width: 100%; }
  .lien { min-height: 44px; }
  .rouge { color: var(--rouge); }
  .intercalaire { margin: 22px 0 10px; }
  .liste { display: flex; flex-direction: column; gap: 8px; }
</style>
