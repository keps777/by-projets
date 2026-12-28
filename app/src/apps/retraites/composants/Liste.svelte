<script lang="ts" generics="T extends { id: string; texte: string; fait?: boolean; bloc?: string }">
  // Une liste qu'on corrige sur place : sujets, engagements, ce qu'on a reçu (spec §39).
  import { nouvelId } from '@core/ids.ts';
  import { ajuster } from './ajuster.ts';
  import Supprimer from './Supprimer.svelte';

  let { items, onchange, nom, ajout = '', cochable = false }: {
    items: T[]; onchange: (items: T[]) => void;
    /** « Sujet », « Engagement »… (noms des champs). */ nom: string;
    /** Texte du champ d'ajout ; sans lui, on ne peut pas ajouter. */ ajout?: string; cochable?: boolean;
  } = $props();

  let neuf = $state('');
  const changer = (id: string, champs: Partial<T>) => onchange(items.map((x) => (x.id === id ? { ...x, ...champs } : x)));
  const retirer = (id: string) => onchange(items.filter((x) => x.id !== id));
  function ajouter(e?: Event) {
    e?.preventDefault();
    const texte = neuf.trim();
    if (!texte) return;
    neuf = '';
    onchange([...items, { id: nouvelId(), texte, ...(cochable ? { fait: false } : {}) } as T]);
  }
</script>

{#if items.length}
  <ul class="filets">
    {#each items as x, i (x.id)}
      <li>
        {#if cochable}
          <button type="button" class="coche" class:faite={x.fait} aria-pressed={!!x.fait} aria-label="{nom} {i + 1} tenu"
            onclick={() => changer(x.id, { fait: !x.fait } as Partial<T>)}><span aria-hidden="true">{x.fait ? '✓' : ''}</span></button>
        {/if}
        <div class="corps">
          {#if x.bloc}<span class="rubrique">{x.bloc}</span>{/if}
          <textarea rows="1" aria-label="{nom} {i + 1}" value={x.texte} use:ajuster={x.texte}
            onchange={(e) => { const t = e.currentTarget.value.trim(); if (t) changer(x.id, { texte: t } as Partial<T>); else e.currentTarget.value = x.texte; }}></textarea>
        </div>
        <Supprimer texte="✕" confirmer="Retirer ?" nom="Retirer : {nom} {i + 1}" onconfirme={() => retirer(x.id)} />
      </li>
    {/each}
  </ul>
{/if}
{#if ajout}
  <form onsubmit={ajouter}>
    <input class="champ" aria-label={ajout} placeholder={ajout} bind:value={neuf} enterkeyhint="done" onblur={() => ajouter()} />
    <button type="submit" class="puce" disabled={!neuf.trim()}>Ajouter</button>
  </form>
{/if}

<style>
  ul { list-style: none; margin: 0; padding: 0; }
  li { display: flex; align-items: center; gap: 8px; padding: 6px 0; }
  .corps { flex: 1; min-width: 0; display: flex; flex-direction: column; }
  textarea { width: 100%; box-sizing: border-box; border: 0; background: none; color: var(--encre); font: inherit; font-size: 17px; line-height: 1.45; padding: 8px 0; resize: none; overflow: hidden; }
  .coche { flex: none; width: 44px; height: 44px; margin-left: -8px; background: none; border: 0; display: flex; align-items: center; justify-content: center; }
  .coche span { width: 26px; height: 26px; box-sizing: border-box; border-radius: 50%; border: 2px solid var(--gris); display: flex; align-items: center; justify-content: center; font-size: 15px; color: var(--papier); }
  .coche.faite span { background: var(--encre); border-color: var(--encre); }
  form { display: flex; align-items: center; gap: 8px; margin-top: 8px; }
  form .champ { flex: 1; min-width: 0; min-height: 48px; }
  form .puce { min-height: 48px; border-radius: 12px; }
  form .puce:disabled { opacity: 0.35; }
</style>
