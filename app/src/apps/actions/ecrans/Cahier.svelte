<script lang="ts">
  import Coque from '../../commun/Coque.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { dire } from '../../../ui/toast.svelte.ts';
  import Dessin from '../composants/Dessin.svelte';
  import Verset from '../composants/Verset.svelte';
  import VoletTemoignage from '../composants/VoletTemoignage.svelte';
  import { jourCourt } from '../logique.ts';
  import { VERSETS, type Temoignage } from '../modele.ts';
  import { temoignages } from '../depot.ts';
  import { onglets } from '../onglets.ts';

  const liste = $derived([...temoignages()].sort((a, b) => b.jour.localeCompare(a.jour)));
  const vu = $derived(liste.find((t) => t.id === routeur.params.get('t')) ?? liste[0] ?? null);
  let edite = $state<Temoignage | null>(null), ouvert = $state(false);
  const ecrire = (t: Temoignage | null) => { edite = t; ouvert = true; };
  async function copier(t: Temoignage) {
    try { await navigator.clipboard.writeText(t.texte); dire('Texte copié'); } catch { dire('Copie impossible'); }
  }
</script>

<Coque titre="Ce que Dieu a fait" surtitre="Cahier{liste.length ? ` · ${liste.length} témoignage${liste.length > 1 ? 's' : ''}` : ''}"
  action={{ label: 'Écrire un témoignage', onclick: () => ecrire(null) }} onglets={onglets('cahier')}>
  <div class="pile">
    <div class="carnet">
      <span class="anneaux" aria-hidden="true">{#each Array(8) as _, i (i)}<i></i>{/each}</span>
      {#if vu}
        <article aria-label="Témoignage">
          <p class="tete"><i></i>{jourCourt(vu.jour)}{vu.lieu ? ` · ${vu.lieu}` : ''}</p>
          <p class="texte">« {vu.texte} »</p>
          <p class="pied">
            <span>Sans son nom</span>
            {#if vu.partage}<button type="button" onclick={() => copier(vu)}><Dessin nom="coche" taille={14} trait={2.6} /> Partage accepté · copier</button>
            {:else}<span>Pour toi seul</span>{/if}
          </p>
          <button type="button" class="modifier" onclick={() => ecrire(vu)}>Modifier</button>
        </article>
      {:else}
        <article><p class="texte vide">La première page est pour toi : ce qu’une personne a dit, ce que Dieu a fait, sans son nom.</p></article>
      {/if}
    </div>
    <div class="carte-bloc"><Verset verset={VERSETS.croitre} /></div>
    {#if liste.length > 1}
      <ul class="filets">
        {#each liste.filter((t) => t !== vu) as t (t.id)}
          <li><button type="button" class="rang" onclick={() => { routeur.definir('t', t.id); document.querySelector('.defile')?.scrollTo({ top: 0, behavior: 'smooth' }); }}>
            <span class="extrait">{t.texte}</span><span class="petit">{jourCourt(t.jour)}</span>
          </button></li>
        {/each}
      </ul>
    {/if}
  </div>
</Coque>
<VoletTemoignage {ouvert} t={edite} onfermer={() => (ouvert = false)} />

<style>
  .carnet { position: relative; margin: 8px 18px 16px; }
  .carnet::before, .carnet::after { content: ''; position: absolute; inset: 0; border-radius: 16px; background: var(--cadre); }
  .carnet::before { transform: rotate(-3deg); }
  .carnet::after { transform: rotate(2.5deg); }
  article { position: relative; z-index: 1; min-height: 340px; box-sizing: border-box; display: flex; flex-direction: column; background: var(--encre); color: var(--papier); border-radius: 16px; padding: 46px 24px 16px; }
  .anneaux { position: absolute; z-index: 2; top: -4px; left: 26px; right: 26px; display: flex; justify-content: space-between; }
  .anneaux i { width: 4px; height: 26px; border-radius: 2px; background: var(--gris); }
  .tete { display: flex; align-items: center; gap: 8px; margin: 0; font-size: 13px; font-weight: 600; }
  .tete i { flex: none; width: 9px; height: 9px; border-radius: 5px; background: var(--rouge); }
  .texte { flex: 1; margin: 14px 0; font-family: var(--serif); font-size: 26px; line-height: 40px; white-space: pre-wrap; overflow-wrap: anywhere; user-select: text;
    background: repeating-linear-gradient(to bottom, transparent 0 39px, color-mix(in srgb, var(--papier) 14%, transparent) 39px 40px); }
  .texte.vide { font-size: 22px; }
  .pied { display: flex; justify-content: space-between; align-items: center; gap: 8px; margin: 0; font-size: 13px; font-weight: 600; }
  .pied button, .modifier { min-height: 44px; background: none; border: 0; padding: 0; color: inherit; font-size: 13px; font-weight: 600; display: inline-flex; align-items: center; gap: 5px; }
  .modifier { align-self: flex-start; text-decoration: underline; text-underline-offset: 3px; }
  ul { list-style: none; margin: 0; padding: 0; }
  .extrait { min-width: 0; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; font-family: var(--serif); font-size: 17px; color: var(--encre); }
  .rang .petit { flex: none; }
</style>
