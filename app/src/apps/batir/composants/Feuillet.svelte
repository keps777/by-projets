<script lang="ts">
  import { untrack } from 'svelte';
  import Volet from '../../../ui/Volet.svelte';
  import type { Saisir } from './feuillet.ts';

  let { saisie, onfermer }: { saisie: Saisir | null; onfermer: () => void } = $props();
  let v = $state<Record<string, string>>({}), sur = $state(false);
  $effect(() => {
    if (!saisie) return;
    const s = saisie;
    untrack(() => { v = Object.fromEntries(s.champs.map((c) => [c.cle, c.valeur ?? ''])); sur = false; });
  });
  const juste = $derived(!!saisie && saisie.champs.every((c) => c.facultatif || String(v[c.cle] ?? '').trim()));

  function garder(e: Event) {
    e.preventDefault();
    if (!saisie || !juste) return;
    saisie.garder(Object.fromEntries(Object.entries(v).map(([k, x]) => [k, String(x ?? '').trim()])));
    onfermer();
  }
  function retirer() {
    if (!sur) { sur = true; return; }
    saisie?.retirer?.();
    onfermer();
  }
</script>

<Volet ouvert={!!saisie} {onfermer} label={saisie?.titre ?? ''}>
  {#if saisie}
    <form class="form" onsubmit={garder}>
      <h2>{saisie.titre}</h2>
      {#if saisie.note}<p>{saisie.note}</p>{/if}
      {#if saisie.idees?.length}
        <div class="puces" role="group" aria-label="Idées">
          {#each saisie.idees as idee (idee)}<button type="button" class="puce" aria-pressed={v[saisie.champs[0].cle] === idee} onclick={() => (v[saisie.champs[0].cle] = idee)}>{idee}</button>{/each}
        </div>
      {/if}
      {#each saisie.champs as c (c.cle)}
        {#if c.type === 'choix'}
          <div class="bt-groupe" role="group" aria-label={c.label}>
            <span>{c.label}</span>
            <div class="puces">{#each c.choix ?? [] as o (o.v)}<button type="button" class="puce" aria-pressed={v[c.cle] === o.v} onclick={() => (v[c.cle] = o.v)}>{o.nom}</button>{/each}</div>
          </div>
        {:else}
          <label>{c.label}
            {#if c.type === 'long'}<textarea class="champ" rows="4" maxlength={c.max ?? 2000} bind:value={v[c.cle]}></textarea>
            {:else if c.type === 'jour'}<input class="champ" type="date" bind:value={v[c.cle]} />
            {:else if c.type === 'mois'}<input class="champ" type="month" placeholder="AAAA-MM" pattern="\d{'{4}'}-\d{'{2}'}" bind:value={v[c.cle]} />
            {:else if c.type === 'nombre'}<input class="champ" type="text" inputmode="numeric" pattern="\d*" maxlength="3" bind:value={v[c.cle]} />
            {:else}<input class="champ" type={c.type === 'tel' ? 'tel' : 'text'} maxlength={c.max ?? 140} autocomplete="off" bind:value={v[c.cle]} />{/if}
          </label>
        {/if}
      {/each}
      <button type="submit" class="valider" disabled={!juste}>{saisie.bouton ?? 'Enregistrer'}</button>
      {#each saisie.autres ?? [] as a (a.nom)}<button type="button" class="lien" onclick={() => { a.faire(); onfermer(); }}>{a.nom}</button>{/each}
      {#if saisie.retirer}<button type="button" class="lien" onclick={retirer}>{sur ? 'Toucher encore pour supprimer' : 'Supprimer'}</button>{/if}
    </form>
  {/if}
</Volet>

<style>
  .bt-groupe { display: flex; flex-direction: column; gap: 6px; font-size: 13px; color: var(--muted); }
</style>
