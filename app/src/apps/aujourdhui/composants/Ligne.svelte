<script lang="ts">
  // Une activité : son numéro, son heure, son temps fait sur prévu, ses points.
  import type { Activite } from '../depot.ts';
  import { dureeDite, heureDite } from '../logique.ts';

  let { a, numero, onclick }: { a: Activite; numero: number | null; onclick: () => void } = $props();
  const maintenant = $derived(a.quand === 'c’est l’heure');
  const etat = $derived(a.enCours ? 'chrono en cours' : a.enPause ? 'en pause' : a.quand);
  const part = $derived(Math.min(100, (a.temps / a.prevu) * 100));
</script>

<li>
  <button type="button" class:fait={a.fait} class:maintenant {onclick}
    aria-label="{numero ? `${numero}. ` : 'Fait : '}{a.titre}, {heureDite(a.debut)}, {dureeDite(a.temps)} sur {dureeDite(a.prevu)}, {a.points.total} points{etat ? `, ${etat}` : ''}">
    <span class="numero" aria-hidden="true">{numero ? `${numero}.` : '✓'}</span>
    <span class="corps">
      <span class="titre">{a.titre}</span>
      <span class="sous"><i class="pastille" style:background={a.couleur}></i>{heureDite(a.debut)}{#if etat}{' · '}<em class:rouge={maintenant || a.enCours}>{etat}</em>{/if}</span>
      <span class="temps"><span class="barre"><span style:width="{part}%"></span></span><span class="chiffres">{dureeDite(a.temps)} / {dureeDite(a.prevu)}</span></span>
    </span>
    <span class="points"><b>{a.points.total}</b><small>pts</small></span>
  </button>
</li>

<style>
  button { display: flex; gap: 10px; align-items: flex-start; width: 100%; box-sizing: border-box; text-align: left; font: inherit; color: var(--encre); background: var(--carte-papier); border: 1px solid var(--trait); border-radius: 16px; padding: 12px 14px 12px 12px; }
  .maintenant { border: 1.5px solid var(--rouge); }
  .numero { flex: none; width: 32px; font-family: var(--serif); font-size: 22px; line-height: 1.2; font-variant-numeric: tabular-nums; }
  .corps { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 4px; }
  .titre { font-family: var(--serif); font-size: 19px; line-height: 1.25; overflow-wrap: anywhere; }
  .sous { font-size: 13px; color: var(--gris); }
  .sous em { font-style: normal; }
  .rouge { color: var(--rouge); font-weight: 600; }
  .pastille { display: inline-block; width: 8px; height: 8px; border-radius: 4px; margin-right: 6px; }
  .temps { display: flex; align-items: center; gap: 10px; margin-top: 2px; }
  .barre { flex: 1; height: 6px; border-radius: 3px; background: var(--trait); overflow: hidden; }
  .barre span { display: block; height: 100%; background: var(--encre); }
  .chiffres { flex: none; font-size: 12px; color: var(--gris); font-variant-numeric: tabular-nums; }
  .points { flex: none; display: flex; flex-direction: column; align-items: center; min-width: 34px; }
  .points b { font-family: var(--serif); font-weight: 500; font-size: 28px; line-height: 1.05; font-variant-numeric: tabular-nums; }
  .points small { font-size: 11px; color: var(--gris); }
  .fait { opacity: 0.6; }
  .fait .titre { text-decoration: line-through; text-decoration-thickness: 1px; }
</style>
