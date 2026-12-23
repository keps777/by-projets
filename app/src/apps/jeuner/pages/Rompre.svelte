<script lang="ts">
  import Coque from '../../commun/Coque.svelte';
  import { maintenantLocal } from '../../../data/temps.svelte.ts';
  import { routeur } from '../../../routeur.svelte.ts';
  import { heure } from '../dates.ts';
  import { marquerRompu, projets } from '../depot.ts';
  import { toutesDates } from '../logique.ts';
  import { estNourriture, FORMES, formeDe } from '../modele.ts';
  import { PSAUME_ROMPRE } from '../versets.ts';

  let { id }: { id: string } = $props();

  const m = $derived(maintenantLocal());
  const d = $derived(toutesDates(projets()).find((x) => x.jeune.id === id));
  const forme = $derived(d ? FORMES[formeDe(d.projet, d.jeune)] : FORMES.repas);
  const repas = $derived(!d || estNourriture(formeDe(d.projet, d.jeune)));
  const commence = $derived(!!d && (d.jeune.jour < m.jour || (d.jeune.jour === m.jour && (!repas || m.minutes >= forme.debut))));
  const ouvert = $derived(!!d && !d.jeune.rompu && commence);
  const leSoir = $derived(!!d && (d.jeune.jour < m.jour || (d.jeune.jour === m.jour && m.minutes >= forme.fin)));
  const rayons = [-80, -68, -56, -44, -32, -20, -8, 4, 16, 28, 40, 52, 64, 76];
  const pas = $derived(repas
    ? [['Un verre d’eau', 'd’abord'], ['Un repas simple', 'sans te presser'], ['Un merci', 'dans ton cahier']]
    : [['Un silence', 'avant de reprendre'], ['Reprends doucement', 'sans tout rattraper'], ['Un merci', 'dans ton cahier']]);
  const surtitre = $derived(!d ? '' : !commence && !d.jeune.rompu ? `Ce jeûne n’a pas commencé` : leSoir ? `${heure(forme.fin)} · le moment est là` : 'Avant l’heure · tu en es libre');

  function rompre() {
    if (!d) return;
    marquerRompu(d.projet.id, id, { jour: m.jour, minutes: Math.floor(m.minutes) });
    routeur.aller(`/jeuner/relecture/${id}`, true);
  }
</script>

<Coque titre={repas ? 'Rends grâce, puis mange doucement' : 'Rends grâce, puis reprends doucement'} retour="/jeuner" ruban={false} {surtitre}
  action={ouvert ? { label: repas ? 'J’ai rompu le jeûne' : 'J’ai terminé', onclick: rompre } : { label: 'Revenir', onclick: () => routeur.aller('/jeuner', true) }}>
  <svg viewBox="0 0 392 {repas ? 248 : 190}" role="img" aria-label={repas ? 'Soleil couchant, un verre d’eau et un pain sur la table' : 'Soleil couchant'}>
    {#each rayons as a (a)}
      {@const r = (a * Math.PI) / 180}
      <path class="rayon" d="M{196 + 92 * Math.sin(r)} {148 - 92 * Math.cos(r)}L{196 + 126 * Math.sin(r)} {148 - 126 * Math.cos(r)}" />
    {/each}
    <path class="soleil" d="M120 148A76 76 0 0 1 272 148Z" />
    <path class="horizon" d="M0 148H392" />
    <path class="ombre" d="M40 162H128M264 162H352M96 174H150M242 174H296" />
    {#if repas}
    <path class="trait" d="M16 236H376" />
    <path class="verre" d="M92 176L100 234H134L142 176Z" />
    <path class="fin" d="M96 196C106 190 126 202 138 195" />
    <path class="pain" d="M196 234C196 196 222 184 254 184C290 184 312 200 312 234Z" />
    <path class="fin" d="M224 196l12 14M248 192l12 16M272 196l12 14" />
    {/if}
  </svg>
  <figure>
    <blockquote>« {PSAUME_ROMPRE.texte} »</blockquote>
    <figcaption>{PSAUME_ROMPRE.ref}</figcaption>
  </figure>
  <ol class="pile">
    {#each pas as [quoi, comment], i (quoi)}
      <li class="carte ligne"><span class="num" aria-hidden="true">{i + 1}</span><span class="corps titre-carte">{quoi}</span><span class="discret">{comment}</span></li>
    {/each}
  </ol>
</Coque>

<style>
  svg { display: block; width: 100%; }
  path { fill: none; stroke: var(--encre); stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
  .rayon { stroke: var(--trait); stroke-width: 2.5; }
  .soleil { fill: var(--encre); }
  .horizon { stroke: var(--gris); stroke-width: 1.5; }
  .ombre { stroke: var(--trait); stroke-width: 1.5; }
  .verre { fill: var(--carte-papier); }
  .pain { fill: var(--cadre); }
  .fin { stroke-width: 1.5; }
  figure { margin: 18px 0; text-align: center; }
  blockquote { margin: 0; font-family: var(--serif); font-size: 21px; line-height: 1.4; text-wrap: balance; }
  figcaption { margin-top: 6px; font-size: 12px; color: var(--gris); }
  ol { list-style: none; margin: 0; padding: 0; }
  .num { width: 34px; height: 34px; flex: none; border-radius: 50%; border: 1px solid var(--gris); display: flex; align-items: center; justify-content: center; font-family: var(--serif); font-size: 17px; }
</style>
