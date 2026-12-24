<script lang="ts">
  import { untrack } from 'svelte';
  import Feuille from '../portails/Feuille.svelte';
  import { enregistrerProche, supprimerProche } from '../portails/depot.ts';
  import { CERCLES, type Cercle, type Proche } from '../portails/proches.ts';

  let { proche, jour, onfermer, onajoute }: { proche: Proche | null; jour: string; onfermer: () => void; onajoute: (id: string) => void } = $props();
  const depart = untrack(() => proche);
  let prenom = $state(depart?.prenom ?? '');
  let cercle = $state<Cercle>(depart?.cercle ?? 1);
  let tel = $state(depart?.tel ?? '');
  let dernier = $state(depart?.dernier ?? '');
  let note = $state(depart?.note ?? '');

  function enregistrer() {
    const id = enregistrerProche({ id: depart?.id, prenom, cercle, tel, dernier: dernier || null, note });
    if (id && !depart) onajoute(id);
    onfermer();
  }
</script>

<Feuille titre={depart ? depart.prenom : 'Quelqu’un à la table'} valide={!!prenom.trim()} onvalider={enregistrer} {onfermer}
  quoi={depart?.prenom ?? ''} onsupprimer={depart ? () => { supprimerProche(depart.id); onfermer(); } : undefined}>
  <label><span class="rubrique">Prénom</span><input class="champ" type="text" maxlength="40" autocomplete="off" bind:value={prenom} /></label>
  <div class="groupe" role="group" aria-label="Son cercle">
    <span class="rubrique">Son cercle</span>
    <div class="puces">
      {#each CERCLES as c (c.id)}<button type="button" class="puce" aria-pressed={cercle === c.id} onclick={() => (cercle = c.id)}>{c.nom}</button>{/each}
    </div>
  </div>
  <label><span class="rubrique">Téléphone (facultatif)</span><input class="champ" type="tel" autocomplete="off" placeholder="+ indicatif et numéro" bind:value={tel} /></label>
  <label><span class="rubrique">Dernier contact (facultatif)</span><input class="champ" type="date" max={jour} bind:value={dernier} /></label>
  <label><span class="rubrique">La dernière fois (facultatif)</span><textarea class="champ" rows="2" maxlength="280" bind:value={note}></textarea></label>
</Feuille>
