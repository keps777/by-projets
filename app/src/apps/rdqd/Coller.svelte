<script lang="ts">
  // Coller une méditation écrite ailleurs dans le format RDQD : elle entre au cahier (spec §21).
  import { routeur } from '../../routeur.svelte.ts';
  import { dire } from '../../ui/toast.svelte.ts';
  import Coque from '../commun/Coque.svelte';
  import { importer, rencontres, secondesDuJour } from './etat.svelte.ts';
  import { nbPoints, refBloc } from './modele.ts';
  import { analyser, ligneHeures, dateCourte } from './texte.ts';
  import { aujourdhui } from '../../data/temps.svelte.ts';

  // Le texte collé reste là tant qu'il n'est pas rangé, même si l'application se ferme.
  const CLE = 'luther-life:rdqd:coller';
  let texte = $state((() => { try { return localStorage.getItem(CLE) ?? ''; } catch { return ''; } })());
  $effect(() => { try { if (texte) localStorage.setItem(CLE, texte); else localStorage.removeItem(CLE); } catch { /* ignoré */ } });

  const lu = $derived(analyser(texte));
  const jour = $derived(lu.jour ?? aujourdhui());
  const rien = $derived(!lu.blocs.length && !lu.libre);
  const deja = $derived(rencontres().some((r) => r.jour === jour && r.debut === lu.debut && r.blocs[0] && lu.blocs[0] && refBloc(r.blocs[0]) === refBloc(lu.blocs[0])));
  // Si le jour a déjà du temps dans le rapport, on évite de le compter deux fois.
  let choix = $state<boolean | null>(null);
  const compter = $derived(choix ?? (secondesDuJour(jour) === 0 && !deja));

  async function coller() {
    try { texte = await navigator.clipboard.readText(); } catch { dire('Touche la zone et choisis « Coller »'); }
  }
  function ajouter() {
    if (rien) return;
    const r = importer(lu, compter);
    texte = '';
    dire('Ajoutée au cahier');
    routeur.aller(`/rdqd/page/${r.id}`, true);
  }
</script>

<Coque titre="Coller." retour="/rdqd/cahier" action={{ label: deja ? 'Ajouter quand même' : 'Ajouter au cahier', onclick: ajouter, desactive: rien }}>
  <textarea class="champ" rows="11" aria-label="Texte de la méditation" placeholder={'RDQD, 21/12/26\n21h47-22h48 (1h01)\n\nActes 3:6-7 « … »\n1. …'} bind:value={texte}></textarea>
  <button type="button" class="lien" onclick={coller}>Coller depuis le presse-papiers</button>
  {#if !rien}
    <div class="lu" aria-live="polite">
      <p class="grand">{lu.blocs.length} passage{lu.blocs.length > 1 ? 's' : ''}, {nbPoints(lu.blocs)} point{nbPoints(lu.blocs) > 1 ? 's' : ''}</p>
      <p class="discret">{[dateCourte(jour) + (lu.jour ? '' : ' (aujourd’hui)'), ligneHeures(lu)].filter(Boolean).join(' · ')}</p>
      {#if lu.blocs.length}<p class="discret">{lu.blocs.map(refBloc).join(', ')}</p>{/if}
      {#if lu.libre}<p class="discret">Le reste du texte est gardé tel quel.</p>{/if}
      {#if deja}<p class="discret">Cette méditation semble déjà dans ton cahier.</p>{/if}
      <label class="compter"><input type="checkbox" checked={compter} onchange={(e) => (choix = e.currentTarget.checked)} /> <span>La compter dans mon rapport (1 fois{lu.secondes ? ' et son temps' : ''})</span></label>
      {#if secondesDuJour(jour) > 0}<p class="discret">Ce jour a déjà du temps dans le rapport.</p>{/if}
    </div>
  {/if}
</Coque>

<style>
  textarea { min-height: 240px; }
  .lien { min-height: 44px; }
  .lu { border-top: 1px solid var(--encre); padding-top: 14px; margin-top: 8px; display: flex; flex-direction: column; gap: 4px; }
  .grand { font-family: var(--serif); font-size: 24px; }
  .compter { display: flex; align-items: center; gap: 12px; min-height: 48px; font-size: 16px; }
  .compter input { width: 24px; height: 24px; accent-color: var(--encre); flex: none; }
</style>
