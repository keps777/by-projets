<script lang="ts">
  // « Ton psaume » après l'Amen, puis les psaumes des jours à relire.
  import Coque from '../../commun/Coque.svelte';
  import PagePsaume from '../composants/PagePsaume.svelte';
  import Voix from '../composants/Voix.svelte';
  import OngletsCahier from '../composants/OngletsCahier.svelte';
  import FeuilleLigne from '../composants/FeuilleLigne.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { dire } from '../../../ui/toast.svelte.ts';
  import { lignesDu, psaumes } from '../magasin.svelte.ts';
  import { composerPsaume, duree, pluriel } from '../logique.ts';
  import { REFRAIN } from '../contenu.ts';
  import { jourEnLettres } from '../etat.svelte.ts';
  import { onglets } from '../onglets.ts';
  import type { Ligne } from '../modele.ts';

  let { jour }: { jour?: string } = $props();
  const fin = $derived(routeur.params.get('fin'));
  const jours = $derived(psaumes());
  const choisi = $derived(jour || jours[0]?.jour || '');
  const lignes = $derived(choisi ? lignesDu(choisi) : []);
  let lit = $state(false);
  let aCorriger = $state<Ligne | null>(null);

  const date = new Intl.DateTimeFormat('fr-CA', { weekday: 'short', timeZone: 'UTC' });
  const court = (j: string) => date.format(new Date(`${j}T12:00:00Z`)).replace('.', '');

  async function copier() {
    try { await navigator.clipboard.writeText(composerPsaume(lignes, REFRAIN)); dire('Psaume copié.'); }
    catch { dire('La copie n’est pas possible ici.'); }
  }
  const lire = () => (lit = true);
</script>

{#if fin !== null}
  <Coque titre="Ton psaume." surtitre={`Amen · ${duree(Number(fin))} · ${pluriel(lignes.length, 'merci')}`} secondaire={{ label: 'À voix haute', onclick: lire }} action={{ label: 'Terminer', onclick: () => routeur.aller('/priere', true) }}>
    <PagePsaume {lignes} />
    <p class="discret centre pousse">Enregistré.</p>
  </Coque>
{:else}
  <Coque titre="Tes psaumes." surtitre="Cahier" onglets={onglets('cahier')}
    action={choisi ? { label: 'Prier à voix haute', onclick: lire } : { label: 'Écrire une grâce', onclick: () => routeur.aller('/priere/grace') }}>
    <OngletsCahier actif="psaumes" />
    {#if choisi}
      <div class="dates">
        {#each jours as p (p.jour)}
          <a href="/priere/psaumes/{p.jour}" aria-current={p.jour === choisi ? 'date' : undefined} aria-label={jourEnLettres(p.jour)}><small>{court(p.jour)}</small><b>{Number(p.jour.slice(8))}</b></a>
        {/each}
      </div>
      <PagePsaume {lignes} choisir={(l) => (aCorriger = l)} />
      <button type="button" class="lien copier" onclick={copier}>Copier ce psaume</button>
    {:else}
      <p class="vide centre">Ton premier psaume s’écrira avec ton premier merci.</p>
    {/if}
    <FeuilleLigne jour={choisi} ligne={aCorriger} fermer={() => (aCorriger = null)} />
  </Coque>
{/if}

{#if lit}<div class="signet"><Voix {lignes} fermer={() => (lit = false)} /></div>{/if}

<style>
  .dates { display: flex; gap: 8px; overflow-x: auto; margin-bottom: 18px; flex: none; }
  .dates a { flex: none; width: 66px; height: 60px; border-radius: 16px; background: var(--carte-papier); border: 1px solid var(--trait); display: flex; flex-direction: column; align-items: center; justify-content: center; color: var(--encre); text-decoration: none; }
  .dates a[aria-current] { background: var(--encre); border-color: var(--encre); color: var(--papier); }
  small { font-size: 11px; }
  b { font-family: var(--serif); font-weight: 500; font-size: 24px; line-height: 1.1; }
  .copier { align-self: center; flex: none; }
  .vide { margin-top: 60px; font-family: var(--serif); font-size: 22px; color: var(--gris); }
</style>
