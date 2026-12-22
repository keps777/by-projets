<script lang="ts">
  import Verset from '../../composants/Verset.svelte';
  import { MERCIS, VERSETS } from '../../contenu.ts';
  import { point } from '../../dessins.ts';
  import { ajouterLigne, jourPriere, lignesDu, retirerLigne } from '../../magasin.svelte.ts';
  import { phraseLibre } from '../../logique.ts';
  import { changer, ui } from '../../etat.svelte.ts';
  import { nouvelId } from '@core/ids.ts';

  let { part }: { part: number } = $props();
  let saisie = $state('');
  const lignes = $derived(lignesDu(jourPriere()));
  const dits = $derived(lignes.filter((l) => ui.priere?.mercis.includes(l.cle)));
  const TOUR = 2 * Math.PI * 121;
  const bout = $derived(point(135, 121, 360 * part - 90));

  function poser(texte: string, cle: string) {
    ajouterLigne(texte, cle);
    if (!ui.priere!.mercis.includes(cle)) changer({ mercis: [...ui.priere!.mercis, cle] });
  }
  function basculer(cle: string, texte: string) {
    if (!lignes.some((l) => l.cle === cle)) return poser(texte, cle);
    retirerLigne(cle);
    changer({ mercis: ui.priere!.mercis.filter((c) => c !== cle) });
  }
  function ajouter(e: Event) {
    e.preventDefault();
    const texte = phraseLibre(saisie);
    if (!texte) return;
    poser(texte, `libre.${nouvelId()}`);
    saisie = '';
  }
</script>

<div class="cadran">
  <svg viewBox="0 0 270 270" role="img" aria-label="Temps d’action de grâce">
    {#each Array.from({ length: 60 }, (_, k) => point(135, 103, k * 6)) as [x, y], i (i)}<circle cx={x.toFixed(1)} cy={y.toFixed(1)} r="1.2" fill="var(--trait)" />{/each}
    <circle cx="135" cy="135" r="121" fill="none" stroke="var(--trait)" stroke-width="7" />
    <circle cx="135" cy="135" r="121" fill="none" stroke="var(--encre)" stroke-width="7" stroke-dasharray="{(TOUR * part).toFixed(1)} 999" transform="rotate(-90 135 135)" />
    <circle cx={bout[0].toFixed(1)} cy={bout[1].toFixed(1)} r="9" fill="var(--rouge)" />
  </svg>
  <p><b>{dits.length}</b><span>merci{dits.length > 1 ? 's' : ''}</span></p>
</div>
<div class="verset"><Verset verset={VERSETS.merci} taille={20} /></div>
<div class="invitations">
  {#each MERCIS as m (m.cle)}
    {@const oui = lignes.some((l) => l.cle === m.cle)}
    <button type="button" class="carte rangee" aria-pressed={oui} onclick={() => basculer(m.cle, m.ligne)}>
      <span class="corps"><span class="serif">{m.titre}</span><span class="petit">{m.ref}</span></span>
      <span class="signe" aria-hidden="true">{oui ? '✓' : '+'}</span>
    </button>
  {/each}
</div>
<p class="dernier pousse" aria-live="polite">{dits.length ? `✓ ${dits.at(-1)!.texte}` : ''}</p>
<form onsubmit={ajouter}><input class="ligne-ecrite" aria-label="Merci pour" placeholder="Merci pour…" enterkeyhint="done" bind:value={saisie} /></form>

<style>
  .cadran { position: relative; width: 250px; margin: 10px auto 0; flex: none; }
  svg { display: block; width: 100%; }
  .cadran p { position: absolute; inset: 0; margin: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; }
  b { font-family: var(--serif); font-weight: 500; font-size: 60px; line-height: 1; }
  .cadran span { margin-top: 6px; font-size: 13px; color: var(--gris); }
  .verset { margin-top: 12px; }
  .invitations { display: flex; flex-direction: column; gap: 8px; margin-top: 14px; }
  .invitations .carte { padding: 8px 16px; }
  .corps { flex: 1; }
  .corps .serif { display: block; font-size: 20px; }
  .signe { width: 32px; height: 32px; flex: none; border-radius: 16px; border: 1px solid var(--moyen); display: flex; align-items: center; justify-content: center; font-weight: 600; }
  [aria-pressed='true'] .signe { background: var(--encre); border-color: var(--encre); color: var(--papier); }
  .dernier { margin-bottom: 0; min-height: 18px; font-size: 13px; color: var(--gris); padding-top: 10px; overflow-wrap: anywhere; }
  form { flex: none; }
</style>
