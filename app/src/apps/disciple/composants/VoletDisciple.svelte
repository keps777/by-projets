<script lang="ts">
  import Volet from '../../../ui/Volet.svelte';
  import Oter from './Oter.svelte';
  import { PAS, type Disciple, type Donnees } from '../modele.ts';
  import { descendDe } from '../lignee.ts';
  import { faitsDepart } from '../logique.ts';
  import { garderDisciple, nouveau, oterDisciple } from '../depot.svelte.ts';

  // Ajouter ou modifier un disciple : prénom, qui l'accompagne, depuis quand, pas de départ. Rien d'autre.
  let { ouvert, disciple = null, parent = null, donnees, auj, onfermer, ongarde, onote }: {
    ouvert: boolean; disciple?: Disciple | null; parent?: string | null; donnees: Donnees; auj: string;
    onfermer: () => void; ongarde?: (d: Disciple) => void; onote?: () => void;
  } = $props();

  let prenom = $state(''), par = $state(''), depuis = $state(''), pas = $state(0);
  let etait = false;
  $effect(() => {
    if (ouvert && !etait) { prenom = disciple?.prenom ?? ''; par = (disciple ? disciple.parent : parent) ?? ''; depuis = disciple?.depuis ?? auj; pas = 0; }
    etait = ouvert;
  });
  const possibles = $derived(donnees.disciples.filter((d) => !disciple || !descendDe(donnees.disciples, d.id, disciple.id)));

  function garder(e: SubmitEvent): void {
    e.preventDefault();
    if (!prenom.trim()) return;
    const d: Disciple = {
      id: disciple?.id ?? nouveau(), prenom: prenom.trim(), parent: par || null, depuis: depuis || auj,
      faits: disciple?.faits ?? faitsDepart(Number(pas))
    };
    garderDisciple(d);
    onfermer();
    ongarde?.(d);
  }
</script>

<Volet {ouvert} {onfermer} label={disciple ? 'Modifier le disciple' : 'Nouveau disciple'}>
  <form class="forme" onsubmit={garder}>
    <h2>{disciple ? disciple.prenom : 'Nouveau disciple'}</h2>
    <label>Prénom<input class="champ" bind:value={prenom} autocomplete="off" /></label>
    <label>Qui l’accompagne
      <select class="champ" bind:value={par}>
        <option value="">Moi</option>
        {#each possibles as d (d.id)}<option value={d.id}>{d.prenom}</option>{/each}
      </select>
    </label>
    <div class="deux">
      <label>Depuis le<input type="date" class="champ" bind:value={depuis} /></label>
      {#if !disciple}
        <label>Pas en cours
          <select class="champ" bind:value={pas}>
            {#each PAS as nom, i (nom)}<option value={i}>{nom}</option>{/each}
          </select>
        </label>
      {/if}
    </div>
    <button type="submit" class="valider" disabled={!prenom.trim()}>{disciple ? 'Enregistrer' : 'Ajouter'}</button>
    {#if disciple}<Oter label="Supprimer ce disciple" onoter={() => { oterDisciple(donnees, disciple!.id); onfermer(); onote?.(); }} />{/if}
  </form>
</Volet>
