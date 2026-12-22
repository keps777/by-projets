<script lang="ts">
  // « Là où tu sèmes » : les lieux, sur une carte dessinée, et leur objectif.
  import Coque from '../../commun/Coque.svelte';
  import Volet from '../../../ui/Volet.svelte';
  import { avancement, type Projet } from '../logique.ts';
  import { QUARTIERS, semis } from '../dessins.ts';
  import { garderProjet, projets, retirerProjet, semences } from '../depot.ts';
  import { onglets } from '../onglets.ts';

  const liste = $derived(projets());
  const toutes = $derived(semences().map((s) => s.v));
  const surCarte = $derived(liste.slice(0, 3));
  /** « Tu es ici » : le lieu de la dernière conversation située. */
  const ici = $derived(Math.max(0, surCarte.findIndex((p) => p.id === [...toutes].reverse().find((s) => surCarte.some((x) => x.id === s.projet))?.projet)));
  const court = (t: string) => (t.length > 11 ? t.slice(0, 10) + '…' : t);

  let ouvert = $state(false), edite = $state<string | null>(null);
  let nom = $state(''), objectif = $state(10), unite = $state<Projet['unite']>('conversations');
  function modifier(id: string | null) {
    const p = liste.find((x) => x.id === id)?.v;
    edite = id; nom = p?.nom ?? ''; objectif = p?.objectif ?? 10; unite = p?.unite ?? 'conversations'; ouvert = true;
  }
  function garder() { garderProjet(edite, { nom, objectif: Math.max(1, Math.round(objectif) || 1), unite }); ouvert = false; }
</script>

<Coque surtitre="Projets" titre="Là où tu sèmes" onglets={onglets('projets')} action={{ label: 'Nouveau projet', onclick: () => modifier(null) }}>
  <svg class="dessin carte-lieux" viewBox="0 0 392 316" role="img" aria-label="Carte des lieux où tu sèmes{surCarte.length ? ' : ' + surCarte.map((p) => p.v.nom).join(', ') : ''}">
    <rect width="392" height="316" class="fond" />
    <path class="rue r12" d="M0 91L392 70M0 214L392 232M132 0L150 316" />
    <path class="rue r9" d="M280 0L258 316" />
    <path class="rue r4" d="M0 150L140 154M150 160L392 144M62 0L70 92M208 76L204 222M330 232L336 316M60 214L52 316" />
    <path class="riviere" d="M0 287C80 250 190 320 392 270" />
    {#each surCarte as p, q (p.id)}
      {#each semis(q, toutes.filter((s) => s.projet === p.id).length) as pt, i (i)}<circle cx={pt.x} cy={pt.y} r="5" class="grain" />{/each}
      <rect class="etiquette" x={QUARTIERS[q].x - 45} y={QUARTIERS[q].y - 15} width="90" height="30" rx="15" />
      <text x={QUARTIERS[q].x} y={QUARTIERS[q].y + 5}>{court(p.v.nom)}</text>
    {/each}
    <circle cx={surCarte.length ? QUARTIERS[ici].cx : 196} cy={surCarte.length ? QUARTIERS[ici].cy : 158} r="16" class="halo" />
    <circle cx={surCarte.length ? QUARTIERS[ici].cx : 196} cy={surCarte.length ? QUARTIERS[ici].cy : 158} r="9" class="ici" />
  </svg>
  <div class="pile">
    {#each liste as p (p.id)}
      {@const a = avancement(p.id, p.v, toutes)}
      <button type="button" class="carte ligne" onclick={() => modifier(p.id)}>
        <svg width="56" height="56" viewBox="0 0 56 56" aria-hidden="true">
          <circle cx="28" cy="28" r="22" class="piste" />
          {#if a.part > 0}<circle cx="28" cy="28" r="22" class="arc" stroke-dasharray="{a.part * 138.2} 138.2" transform="rotate(-90 28 28)" />{/if}
        </svg>
        <span class="corps"><b>{p.v.nom}</b><small>{a.texte}</small></span>
        <span class="droite">{a.pourcent} %</span>
      </button>
    {:else}
      <p class="vide">Aucun lieu encore. Où veux-tu semer : au campus, chez tes voisins, au travail ?</p>
    {/each}
  </div>
</Coque>

<Volet ouvert={ouvert} onfermer={() => (ouvert = false)} label={edite ? 'Modifier le projet' : 'Nouveau projet'}>
  <form class="signet wg formulaire volet" onsubmit={(e) => { e.preventDefault(); if (nom.trim()) garder(); }}>
    <h2>{edite ? 'Modifier le projet' : 'Nouveau projet'}</h2>
    <label>Lieu ou groupe<input class="champ" bind:value={nom} maxlength="40" /></label>
    <label>Objectif<input class="champ" type="number" min="1" inputmode="numeric" bind:value={objectif} /></label>
    <div class="puces" role="group" aria-label="Compté en">
      <button type="button" class="puce" aria-pressed={unite === 'conversations'} onclick={() => (unite = 'conversations')}>Conversations</button>
      <button type="button" class="puce" aria-pressed={unite === 'jours'} onclick={() => (unite = 'jours')}>Jours de sortie</button>
    </div>
    <button type="submit" class="bouton" disabled={!nom.trim()}>Garder</button>
    {#if edite}<button type="button" class="lien gris" onclick={() => { retirerProjet(edite!); ouvert = false; }}>Retirer ce projet (les conversations restent comptées)</button>{/if}
  </form>
</Volet>

<style>
  .carte-lieux { border-radius: 20px; }
  .fond { fill: var(--carte-papier); }
  .rue { fill: none; stroke: var(--papier); }
  .r12 { stroke-width: 12; } .r9 { stroke-width: 9; } .r4 { stroke-width: 4; }
  .riviere { fill: none; stroke: var(--trait); stroke-width: 20; }
  .grain { fill: var(--encre); }
  .etiquette { fill: var(--papier); stroke: var(--trait); }
  text { font-size: 13px; font-weight: 600; text-anchor: middle; fill: var(--encre); }
  .halo { fill: var(--papier); }
  .ici { fill: var(--rouge); }
  .piste, .arc { fill: none; stroke-width: 7; }
  .piste { stroke: var(--trait); }
  .arc { stroke: var(--gris); stroke-linecap: round; }
  .volet { background: none; }
</style>
