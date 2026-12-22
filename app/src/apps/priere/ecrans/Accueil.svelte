<script lang="ts">
  import Coque from '../../commun/Coque.svelte';
  import Verset from '../composants/Verset.svelte';
  import { PARCOURS } from '../contenu/parcours.ts';
  import { ISOLES } from '../contenu/refs.ts';
  import { etatChrono, mesTemps, secondesChrono } from '../magasin.svelte.ts';
  import { duree, dureeChrono } from '../logique.ts';
  import { amen, commencer, ui } from '../etat.svelte.ts';
  import { onglets } from '../onglets.ts';

  const etat = $derived(etatChrono());
  const t = $derived(mesTemps());
  const action = $derived(
    etat === 'cours' ? { label: `Revenir à la prière · ${dureeChrono(secondesChrono())}`, onclick: () => commencer('/priere/temps') }
      : etat === 'arret' ? { label: `Enregistrer mon temps · ${duree(secondesChrono())}`, onclick: () => (ui.cacheFin = false) }
        : { label: 'Commencer à prier', onclick: () => commencer('/priere/p/grace/0') });
  const secondaire = $derived(
    etat === 'cours' ? { label: 'Amen, arrêter', onclick: amen }
      : etat === 'repos' ? { label: 'Juste prier, avec le chrono', onclick: () => commencer('/priere/temps') }
        : null);
</script>

<Coque titre="Prier." {action} {secondaire} onglets={onglets('prier')}>
  <Verset ref={ISOLES.accueil} taille="petit" />

  <a class="temps" href="/priere/jusquici" aria-label={`Aujourd’hui ${duree(t.jour)}, cette semaine ${duree(t.semaine)}. Voir tout`}>
    <span><span class="rubrique">Aujourd’hui</span><b>{duree(t.jour)}</b></span>
    <span><span class="rubrique">Cette semaine</span><b>{duree(t.semaine)}</b></span>
  </a>

  <p class="rubrique titre-liste">Prier en étant guidé</p>
  <button type="button" class="grace" onclick={() => commencer('/priere/p/grace/0')}>
    <span><span class="nom serif-titre">{PARCOURS[0].nom}</span><span class="resume">{PARCOURS[0].resume}</span></span>
    <span aria-hidden="true">→</span>
  </button>
  <div class="autres">
    {#each PARCOURS.slice(1) as p (p.id)}
      <button type="button" class="serif-titre" onclick={() => commencer(`/priere/p/${p.id}/0`)}>{p.nom}</button>
    {/each}
  </div>

  <div class="liens">
    <button type="button" class="lien" onclick={() => (ui.rapide = true)}>Une grâce en 10 secondes</button>
    <a class="lien" href="/priere/difficile">Jour difficile</a>
    <button type="button" class="lien" onclick={() => (ui.saisie = true)}>Noter un temps déjà fait</button>
    <a class="lien" href="/priere/psaume">Mon psaume du jour</a>
  </div>
</Coque>

<style>
  .temps { display: flex; margin: 16px 0 16px; padding: 14px 0; border-top: 1px solid var(--encre); border-bottom: 1px solid var(--trait); color: var(--encre); text-decoration: none; }
  .temps > span { flex: 1; display: flex; flex-direction: column; gap: 2px; }
  .temps b { font-family: var(--serif); font-weight: 500; font-size: 32px; line-height: 1.1; font-variant-numeric: tabular-nums; }
  .titre-liste { margin: 0 0 8px; }
  .grace { display: flex; align-items: center; justify-content: space-between; gap: 12px; width: 100%; padding: 10px 0; background: none; border: 0; border-top: 1px solid var(--trait); text-align: left; }
  .grace > span:first-child { display: flex; flex-direction: column; gap: 2px; }
  .nom { font-size: 27px; }
  .resume { font-size: 13px; color: var(--gris); }
  .autres { display: flex; border-top: 1px solid var(--trait); border-bottom: 1px solid var(--trait); }
  .autres button { flex: 1; min-height: 52px; background: none; border: 0; font-size: 19px; }
  .autres button + button { border-left: 1px solid var(--trait); }
  .liens { display: grid; grid-template-columns: 1fr 1fr; column-gap: 12px; margin-top: 6px; }
  .liens .lien { display: flex; align-items: center; min-height: 44px; font-size: 14px; text-align: left; }
  .liens .lien:nth-child(even) { justify-content: flex-end; text-align: right; }
</style>
