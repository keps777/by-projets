<script lang="ts">
  // Vivre la rencontre (ou la corriger) : présences d'une touche, nouveaux, prière, ce que Dieu a fait (spec §43).
  import { onDestroy } from 'svelte';
  import Coque from '../../commun/Coque.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { dire } from '../../../ui/toast.svelte.ts';
  import Passage from '../composants/Passage.svelte';
  import Sujets from '../composants/Sujets.svelte';
  import Supprimer from '../composants/Supprimer.svelte';
  import { accueillir, modifierRencontre, personnes, presence, rencontre, supprimerRencontre, terminer } from '../depot.ts';
  import { estMembre, GENRES } from '../modele.ts';
  import { jourTitre } from '../textes.ts';

  let { id }: { id: string } = $props();
  const r = $derived(rencontre(id));
  const gens = $derived([...personnes()].sort((a, b) => Number(estMembre(b.etape)) - Number(estMembre(a.etape))));

  // Rencontre supprimée ou adresse inconnue : retour à l'accueil.
  $effect(() => { if (!r) routeur.aller('/assemblee', true); });

  const dejaTenue = (() => !!rencontre(id)?.tenue)();
  let prenom = $state('');
  function ajouter(e: SubmitEvent) {
    e.preventDefault();
    accueillir(id, prenom);
    prenom = '';
  }

  let fait = $state((() => rencontre(id)?.fait ?? '')());
  const garderFait = () => { const t = fait.trim(); if (r && t !== r.fait) modifierRencontre(id, { fait: t }); };
  // Rien de tapé ne se perd : gardé après une courte pause, et en quittant l'écran.
  let attente: ReturnType<typeof setTimeout> | undefined;
  const bientot = () => { clearTimeout(attente); attente = setTimeout(garderFait, 300); };
  onDestroy(() => { clearTimeout(attente); garderFait(); });

  const compter = (cle: 'decisions' | 'baptemes', d: number) => { if (r) modifierRencontre(id, { [cle]: Math.max(0, r[cle] + d) }); };
  const COMPTES = [['decisions', 'Décisions pour Christ'], ['baptemes', 'Baptêmes']] as const;

  function finir() {
    garderFait();
    if (dejaTenue) { routeur.retour('/assemblee/parcours'); return; }
    terminer(id);
    dire('Rencontre gardée');
    routeur.aller('/assemblee', true);
  }
</script>

{#if r}
  <Coque titre={dejaTenue ? 'Corriger.' : 'Vivre.'} surtitre={jourTitre(r.jour)} retour="/assemblee" relief
    action={{ label: dejaTenue ? 'C’est corrigé' : 'Terminer la rencontre', onclick: finir }}>
    <h2 class="rubrique a-etiq premier">Présents · <span aria-live="polite">{r.presents.length}</span></h2>
    {#if gens.length}
      <div class="presents" role="group" aria-label="Présences">
        {#each gens as p (p.id)}
          <button type="button" class="present" aria-pressed={r.presents.includes(p.id)} onclick={() => presence(id, p.id)}>
            <span>{p.prenom}</span>{#if r.nouveaux.includes(p.id)}<small>nouveau</small>{:else if p.etape === 'invite'}<small>invité</small>{/if}
          </button>
        {/each}
      </div>
    {/if}
    <form class="ajout" onsubmit={ajouter}>
      <input class="champ" aria-label="Prénom d’un nouveau" placeholder="Un nouveau ? Son prénom" bind:value={prenom} maxlength="30" autocomplete="off" enterkeyhint="done" />
      <button type="submit" class="puce" disabled={!prenom.trim()}>Ajouter</button>
    </form>

    <h2 class="rubrique a-etiq">Programme</h2>
    <ol class="a-liste filets" aria-label="Programme">
      {#each r.programme as m (m.id)}
        <li>
          <div class="a-rang">
            <span class="corps"><b>{m.titre || GENRES[m.genre]}</b></span>
            {#if m.qui}<span class="a-fin">{m.qui}</span>{/if}
          </div>
          {#if m.genre === 'parole' && m.passage}<Passage passage={m.passage} />{/if}
        </li>
      {/each}
    </ol>

    <h2 class="rubrique a-etiq">Sujets de prière</h2>
    <Sujets />

    <h2 class="rubrique a-etiq">Ce que Dieu a fait</h2>
    <textarea class="champ" rows="4" aria-label="Ce que Dieu a fait" placeholder="Une parole, un exaucement, un moment à garder…" bind:value={fait} oninput={bientot} onchange={garderFait}></textarea>

    {#each COMPTES as [cle, nom] (cle)}
      <div class="compte" role="group" aria-label={nom}>
        <span>{nom}</span>
        <button type="button" aria-label="Moins : {nom}" disabled={r[cle] === 0} onclick={() => compter(cle, -1)}>−</button>
        <output>{r[cle]}</output>
        <button type="button" aria-label="Plus : {nom}" onclick={() => compter(cle, 1)}>+</button>
      </div>
    {/each}

    <div class="a-bas">
      <Supprimer texte="Supprimer cette rencontre" onconfirme={() => supprimerRencontre(id)} />
    </div>
  </Coque>
{/if}

<style>
  .premier { margin-top: 0; }
  .presents { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px 10px; margin-bottom: 14px; }
  .present { min-height: 58px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; padding: 6px 4px; border-radius: 18px; border: 1px solid var(--r-bord); background: var(--r-touche); box-shadow: 0 5px 0 var(--r-tranche); color: var(--encre); font: 600 15px/1.2 var(--sans); overflow-wrap: anywhere; }
  .present span { max-width: 100%; }
  .present small { font-weight: 400; font-size: 11px; opacity: 0.7; }
  .present[aria-pressed='true'] { background: var(--encre); border-color: var(--encre); color: var(--papier); box-shadow: 0 5px 0 var(--r-tranche-inv); }
  .ajout { display: flex; gap: 8px; }
  .ajout .champ { flex: 1; min-width: 0; min-height: 50px; }
  .ajout .puce { min-height: 50px; border-radius: 16px; }
  .ajout .puce:disabled { opacity: 0.35; }
  li :global(.ecriture) { font-size: 18px; }
  .compte { display: flex; align-items: center; gap: 8px; margin-top: 16px; font-size: 16px; font-weight: 600; }
  .compte span { flex: 1; }
  .compte button { width: 48px; height: 48px; border-radius: 14px; border: 1px solid var(--trait); background: none; color: var(--encre); font-size: 22px; }
  .compte button:disabled { opacity: 0.3; }
  .compte output { min-width: 34px; text-align: center; font-family: var(--serif); font-size: 26px; }
</style>
