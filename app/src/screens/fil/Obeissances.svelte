<script lang="ts">
  import Icone from '../../ui/Icone.svelte';
  import { dire } from '../../ui/toast.svelte.ts';
  import { ajouterObeissance, changerEtat, commenterObeissance, obeissancesDuJour, retirerObeissance } from '../../data/actions/obeissances.ts';
  import { bilan, ETATS, type EtatObeissance } from './obeissances.ts';
  import type { Jour } from '@core/types.ts';

  /** Tableau des obéissances à Dieu du jour : ce qui est attendu (colonne large) et son état (à faire, en cours, fait, fait avec étoile + commentaire). */
  let { jour }: { jour: Jour } = $props();

  const liste = $derived(obeissancesDuJour(jour));
  const b = $derived(bilan(liste));
  let nouveau = $state('');
  let quotidienne = $state(true);
  let ouvertes = $state<Record<string, boolean>>({});

  function ajouter() {
    if (!nouveau.trim()) { dire('Écris l’obéissance attendue'); return; }
    ajouterObeissance(jour, nouveau, quotidienne);
    nouveau = '';
  }
  function etat(id: string, e: EtatObeissance) {
    changerEtat(jour, id, e);
    ouvertes[id] = e === 'etoile';
  }
</script>

<section class="obeissances" aria-label="Obéissances du jour">
  <header class="tete">
    <h2 class="serif">Obéissances à Dieu</h2>
    <span class="bilan mono" aria-label="{b.faites} faites sur {b.total}">{b.faites}/{b.total}{#if b.etoiles} · ★ {b.etoiles}{/if}</span>
  </header>

  <table>
    <thead><tr><th scope="col">Obéissance attendue</th><th scope="col" class="c-etat">État</th></tr></thead>
    <tbody>
      {#each liste as o (o.id)}
        <tr class:fait={o.etat === 'fait' || o.etat === 'etoile'}>
          <td class="c-texte">
            <span class="texte">{o.texte}</span>
            {#if o.quotidienne}<small class="muted chaque">Chaque jour</small>{/if}
            {#if o.etat === 'etoile' || ouvertes[o.id]}
              <input class="commentaire" type="text" placeholder="Commentaire (facultatif)" aria-label="Commentaire : {o.texte}" value={o.commentaire}
                onchange={(e) => commenterObeissance(jour, o.id, e.currentTarget.value)} />
            {/if}
          </td>
          <td class="c-etat">
            <select class="e-{o.etat}" aria-label="État : {o.texte}" value={o.etat} onchange={(e) => etat(o.id, e.currentTarget.value as EtatObeissance)}>
              {#each ETATS as x (x.valeur)}<option value={x.valeur}>{x.court} {x.label}</option>{/each}
            </select>
            <button type="button" class="retirer" aria-label="Retirer {o.texte}" onclick={() => retirerObeissance(jour, o.id)}><Icone nom="fermer" taille={13} trait={2.4} /></button>
          </td>
        </tr>
      {:else}
        <tr><td colspan="2" class="vide"><span class="serif">Aucune obéissance attendue pour ce jour.</span><small class="muted">Ajoute ce que Dieu t’a demandé de faire aujourd’hui.</small></td></tr>
      {/each}
    </tbody>
  </table>

  <form class="ajout" onsubmit={(e) => { e.preventDefault(); ajouter(); }}>
    <input type="text" placeholder="Nouvelle obéissance attendue…" aria-label="Nouvelle obéissance" bind:value={nouveau} maxlength="160" />
    <label class="chaque-jour"><input type="checkbox" bind:checked={quotidienne} /> Chaque jour</label>
    <button type="submit" class="ok">Ajouter</button>
  </form>
</section>

<style>
  .obeissances { display: flex; flex-direction: column; gap: 12px; padding: 0 2px 8px; }
  .tete { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; }
  h2 { margin: 0; font-size: 24px; font-style: italic; font-weight: 600; }
  .bilan { font-size: 13px; color: var(--muted); }
  table { width: 100%; border-collapse: separate; border-spacing: 0; border: 1.5px solid var(--texte); border-radius: 8px; overflow: hidden; background: var(--surface); }
  th { text-align: left; font-size: 11px; letter-spacing: .07em; text-transform: uppercase; color: var(--fond); background: var(--texte); padding: 10px 12px; }
  .c-etat { width: 168px; }
  td { padding: 10px 12px; border-top: 1px solid var(--ligne); vertical-align: top; }
  tbody tr:first-child td { border-top: 0; }
  td.c-etat { display: table-cell; white-space: nowrap; }
  .c-texte { display: table-cell; } .texte { display: block; font-size: 15.5px; line-height: 1.35; font-weight: 600; } .fait .texte { color: var(--muted); text-decoration: line-through; text-decoration-thickness: 1px; }
  .chaque { display: block; margin-top: 2px; font-size: 11.5px; }
  .commentaire { width: 100%; margin-top: 8px; height: 42px; border-radius: 10px; border: 1px solid var(--ligne); background: var(--surface-2); color: var(--texte); padding: 0 10px; font-size: 14px; min-width: 0; }
  select { height: 44px; max-width: 142px; border-radius: 10px; border: 1px solid var(--ligne); background: var(--surface-2); color: var(--texte); font-size: 14px; font-weight: 600; padding: 0 8px; }
  select.e-encours { border-color: var(--alerte); } select.e-fait { border-color: var(--bon); background: color-mix(in srgb, var(--bon) 14%, var(--surface-2)); } select.e-etoile { border-color: var(--bon); background: color-mix(in srgb, var(--bon) 30%, var(--surface-2)); }
  .retirer { width: 44px; height: 44px; margin-left: 2px; border: 0; background: transparent; color: var(--muted); display: inline-flex; align-items: center; justify-content: center; vertical-align: top; }
  .vide { text-align: center; padding: 26px 12px; } .vide span { display: block; font-size: 18px; font-style: italic; } .vide small { display: block; margin-top: 4px; }
  .ajout { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }
  .ajout > input[type='text'] { flex: 1 1 200px; min-width: 0; height: 48px; border-radius: 14px; border: 1px solid var(--ligne); background: var(--surface); color: var(--texte); padding: 0 14px; font-size: 16px; }
  .chaque-jour { display: inline-flex; align-items: center; gap: 6px; font-size: 13px; color: var(--muted); min-height: 44px; }
  .ok { height: 48px; padding: 0 20px; border-radius: 14px; border: 0; background: var(--inverse); color: var(--inverse-texte); font-size: 15px; font-weight: 600; }
  @media (max-width: 420px) { .c-etat { width: 150px; } select { max-width: 112px; font-size: 13px; } }
</style>
