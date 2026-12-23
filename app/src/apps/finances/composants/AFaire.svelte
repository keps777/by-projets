<script lang="ts">
  // Après la confirmation : ce que je fais moi-même (l'application ne touche à aucun compte).
  import { ecrireDon, idDon } from '../depot.ts';
  import { vue } from '../etat.svelte.ts';
  import { dollars } from '../logique/argent.ts';
  import { donnePour, resteADonner } from '../logique/donner.ts';
  import type { Paie } from '../logique/types.ts';

  let { paie }: { paie: Paie } = $props();
  const dons = $derived((['dime', 'offrande'] as const).map((type) => {
    const du = type === 'dime' ? paie.dime : paie.offrande;
    return { type, nom: type === 'dime' ? 'la dîme' : 'l’offrande', du, reste: resteADonner(du, donnePour(vue.tout.dons, type, paie.jour)) };
  }).filter((d) => d.du > 0));
  const objectifs = $derived(vue.tout.objectifs.filter((o) => paie.objectifs[o.id]));
</script>

<div class="carte">
  <b>C’est réparti. À faire de ton côté :</b>
  {#each dons as d (d.type)}
    {#if d.reste}
      <button type="button" class="ligne geste" onclick={() => ecrireDon({ id: idDon(d.type, paie.jour), type: d.type, paie: paie.jour, jour: vue.jour, cents: d.du, libelle: '' })}>
        <span class="rond" aria-hidden="true"></span><span class="grand">Donner {d.nom}</span><span>{dollars(d.reste)}</span>
      </button>
    {:else}
      <span class="ligne geste"><span class="rond fait" aria-hidden="true">✓</span><span class="grand">{d.nom === 'la dîme' ? 'Dîme donnée' : 'Offrande donnée'}</span></span>
    {/if}
  {/each}
  {#each objectifs as o (o.id)}<span class="ligne geste"><span class="grand">Mettre de côté : {o.nom}</span><span>{dollars(paie.objectifs[o.id])}</span></span>{/each}
  {#if paie.charges}<span class="ligne geste"><span class="grand">Garder pour les factures</span><span>{dollars(paie.charges)}</span></span>{/if}
</div>

<style>
  .geste { width: 100%; min-height: 44px; padding: 0; background: none; border: 0; color: var(--encre); font: inherit; font-size: 15px; text-align: left; }
  .rond { flex: none; width: 24px; height: 24px; border-radius: 50%; border: 2px solid var(--rouge); box-sizing: border-box; display: flex; align-items: center; justify-content: center; font-size: 13px; }
  .rond.fait { background: var(--encre); border-color: var(--encre); color: var(--papier); }
</style>
