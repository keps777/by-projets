<script lang="ts">
  // Ton psaume : les mercis du jour, à la manière du Psaume 136.
  import Coque from '../../commun/Coque.svelte';
  import Verset from '../composants/Verset.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { dire } from '../../../ui/toast.svelte.ts';
  import { parcoursDe } from '../contenu/parcours.ts';
  import { ISOLES } from '../contenu/refs.ts';
  import { refrain } from '../psaume.ts';
  import { etatChrono, jourPriere, lignesDu, retirerLigne, secondesChrono } from '../magasin.svelte.ts';
  import { composerPsaume, dureeChrono } from '../logique.ts';
  import { amen, jourEnLettres } from '../etat.svelte.ts';

  let { jour = '' }: { jour?: string } = $props();

  const leJour = $derived(jour || jourPriere());
  const lignes = $derived(lignesDu(leJour));
  const parcours = $derived(parcoursDe(routeur.params.get('parcours') ?? ''));
  const action = $derived(etatChrono() === 'cours'
    ? { label: `Amen · ${dureeChrono(secondesChrono())}`, onclick: () => { amen(); routeur.aller('/priere'); } }
    : { label: 'Amen', onclick: () => routeur.aller('/priere') });
  const secondaire = $derived(lignes.length ? { label: 'Le prier à voix haute', onclick: () => routeur.aller(`/priere/voix/${leJour}`) } : null);

  async function copier() {
    try { await navigator.clipboard.writeText(composerPsaume(lignes, refrain)); dire('Psaume copié.'); }
    catch { dire('Copie impossible sur cet appareil.'); }
  }
</script>

<Coque titre="Ton psaume." surtitre={jourEnLettres(leJour)} retour="/priere" {action} {secondaire}>
  {#if parcours}<div class="envoi"><Verset ref={parcours.envoi} /></div>{/if}
  {#if lignes.length}
    <ol>
      {#each lignes as l (l.cle)}
        <li>
          <p class="ecriture">{l.texte},<em>{refrain}</em></p>
          <button type="button" aria-label={`Retirer : ${l.texte}`} onclick={() => retirerLigne(l.cle, leJour)}>×</button>
        </li>
      {/each}
    </ol>
  {:else}
    <p class="discret">Rien encore. Touche « + » à côté d’une grâce et elle entrera ici, avec le refrain du {ISOLES.refrain.replace('Psaumes', 'Psaume').split(':')[0]}.</p>
  {/if}
  <div class="liens">
    {#if lignes.length}<button type="button" class="lien" onclick={copier}>Copier</button>{/if}
    {#if etatChrono() === 'cours'}<a class="lien" href="/priere/temps">Continuer à prier</a>{/if}
  </div>
</Coque>

<style>
  .envoi { padding-bottom: 18px; margin-bottom: 4px; border-bottom: 1px solid var(--encre); }
  ol { list-style: none; margin: 0; padding: 0; }
  li { display: flex; align-items: flex-start; gap: 4px; margin-top: 16px; }
  li p { flex: 1; min-width: 0; margin: 0; font-size: 21px; line-height: 1.4; overflow-wrap: anywhere; }
  em { display: block; color: var(--gris); }
  li button { flex: none; width: 44px; height: 44px; margin-top: -8px; background: none; border: 0; color: var(--gris); font-size: 20px; }
  .liens { display: flex; gap: 24px; margin-top: 18px; }
  .liens a { display: flex; align-items: center; }
</style>
