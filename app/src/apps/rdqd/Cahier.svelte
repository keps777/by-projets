<script lang="ts">
  // Mon cahier : le cahier « RDQD » de Luther Life, une page à la fois (spec §21).
  import { routeur } from '../../routeur.svelte.ts';
  import { dire } from '../../ui/toast.svelte.ts';
  import Volet from '../../ui/Volet.svelte';
  import Coque from '../commun/Coque.svelte';
  import EditeurRiche from '../../screens/carnet/EditeurRiche.svelte';
  import '../../screens/carnet/riche.css';
  import { hydraterAction } from '../../screens/carnet/hydrater.ts';
  import { estVide, nettoyer, texteVersHtml } from '../../screens/carnet/riche.ts';
  import { signatureDe, supprimerChapitre, texteSignature, titreChapitre } from '../../data/actions/livres.ts';
  import Heures from './Heures.svelte';
  import { onglets } from './onglets.ts';
  import { livreRdqd, modifierPageRdqd, pagesRdqd } from './cahier-ll.ts';
  import { enCours, projets, rencontres, supprimer, versionChoisie } from './etat.svelte.ts';
  import { proposer } from './suite.ts';

  const livre = $derived(livreRdqd());
  const pages = $derived(pagesRdqd(livre));
  // La page demandée, sinon la dernière écrite.
  const rang = $derived.by(() => { const i = pages.findIndex((p) => p.id === routeur.params.get('p')); return i < 0 ? pages.length - 1 : i; });
  const page = $derived(pages[rang]);
  const signature = $derived.by(() => { const g = page && signatureDe(page); return g ? texteSignature(g) : ''; });
  const contenu = $derived(page ? nettoyer(page.contenu ?? texteVersHtml(page.texte)) : '');
  const rencontre = $derived(page ? rencontres().find((r) => r.note === page.id) : undefined);

  const montrer = (i: number) => { const p = pages[Math.max(0, Math.min(pages.length - 1, i))]; if (p) { routeur.definir('p', p.id); heures = false; requestAnimationFrame(() => document.querySelector('.defile')?.scrollTo({ top: 0 })); } };

  let depart: { x: number; y: number } | null = null;
  function glisseDebut(e: TouchEvent) { depart = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null; }
  function glisseFin(e: TouchEvent) {
    const d = depart, t = e.changedTouches[0]; depart = null;
    if (d && t && Math.abs(t.clientX - d.x) > 60 && Math.abs(t.clientX - d.x) > 2 * Math.abs(t.clientY - d.y)) montrer(rang + (t.clientX < d.x ? 1 : -1));
  }

  let sommaire = $state(false), heures = $state(false), q = $state('');
  const trouvees = $derived(pages.map((p, i) => ({ p, i })).filter(({ p }) => !q.trim() || p.texte.toLocaleLowerCase('fr').includes(q.trim().toLocaleLowerCase('fr'))).reverse());

  let ed = $state<{ id: string; html: string } | null>(null);
  function enregistrer(html: string) {
    if (!ed) return;
    if (estVide(html)) { dire('La page est vide'); return; }
    modifierPageRdqd(ed.id, html);
    ed = null; dire('Page enregistrée');
  }
  function effacer() {
    const p = pages.find((x) => x.id === ed?.id);
    if (!p || !livre) { ed = null; return; }
    const r = rencontres().find((x) => x.note === p.id);
    if (!window.confirm(`Supprimer cette page${r?.saisie ? ' et son temps dans le rapport' : ''} ?`)) return;
    if (r) supprimer(r); else supprimerChapitre(livre.id, p, livre.chapitres);
    ed = null; routeur.definir('p', null);
  }
  async function copier() {
    if (!page) return;
    try { await navigator.clipboard.writeText([page.texte, signature].filter(Boolean).join('\n\n')); dire('Page copiée'); } catch { dire('Copie impossible sur cet appareil'); }
  }
  function nouvelle() {
    if (!enCours.b) {
      const p = proposer(rencontres(), projets());
      enCours.demarrer({ lieu: p.lieu, projet: p.projet?.id ?? null });
      enCours.changer({ version: versionChoisie() });
    }
    routeur.aller('/rdqd/rencontre');
  }
</script>

<Coque titre="Mon cahier" surtitre={pages.length ? `Page ${rang + 1} sur ${pages.length}` : 'RDQD'} onglets={onglets('cahier')} rubanDefile
  action={{ label: enCours.b ? 'Reprendre la rencontre' : 'Nouvelle RDQD', onclick: nouvelle }}>
  <span class="rdqd-cote" hidden></span>
  <div class="outils">
    <button type="button" class="puce" onclick={() => { q = ''; sommaire = true; }}>Sommaire</button>
    {#if page}
      <button type="button" class="puce" onclick={() => (ed = { id: page.id, html: page.contenu ?? texteVersHtml(page.texte) })}>Modifier</button>
      <button type="button" class="puce" onclick={copier}>Copier</button>
      {#if rencontre}<button type="button" class="puce" aria-expanded={heures} onclick={() => (heures = !heures)}>Heure</button>{/if}
    {/if}
  </div>
  {#if heures && rencontre}<Heures r={rencontre} />{/if}

  {#if page}
    <!-- svelte-ignore a11y_no_static_element_interactions -->
    <article class="feuille riche" aria-label={titreChapitre(page)} ontouchstart={glisseDebut} ontouchend={glisseFin}>
      {#key page.id}<div use:hydraterAction={contenu}>{@html contenu}</div>{/key}
      {#if signature}<p class="signature">{signature}</p>{/if}
    </article>
    <nav class="tourner" aria-label="Pages">
      <button type="button" class="rond-p" aria-label="Page précédente" disabled={rang <= 0} onclick={() => montrer(rang - 1)}>‹</button>
      <span>{rang + 1} / {pages.length}</span>
      <button type="button" class="rond-p" aria-label="Page suivante" disabled={rang >= pages.length - 1} onclick={() => montrer(rang + 1)}>›</button>
    </nav>
  {:else}
    <article class="feuille vide">
      <p class="sf">Ton cahier est vide.</p>
      <p class="discret">Chaque rencontre terminée y devient une page.</p>
    </article>
  {/if}
</Coque>

<Volet ouvert={sommaire} onfermer={() => (sommaire = false)} label="Sommaire">
  <input class="champ" type="search" aria-label="Chercher dans le cahier" placeholder="Un mot, un verset" bind:value={q} />
  <ol class="sommaire">
    {#each trouvees as { p, i } (p.id)}
      {@const g = signatureDe(p)}
      <li><button type="button" aria-current={i === rang ? 'page' : undefined} onclick={() => { sommaire = false; montrer(i); }}>
        <span class="num">{i + 1}</span><span class="corps"><span class="sf">{titreChapitre(p)}</span>{#if g && texteSignature(g)}<small>{texteSignature(g)}</small>{/if}</span>
      </button></li>
    {:else}
      <li><p class="discret">Aucune page.</p></li>
    {/each}
  </ol>
  <button type="button" class="choix" onclick={() => { sommaire = false; routeur.aller('/rdqd/coller'); }}>Coller une méditation</button>
</Volet>

<EditeurRiche livre ouvert={ed !== null} curseurBloc={-1} html={ed?.html ?? ''} titre="Modifier la page" onenregistrer={enregistrer} onfermer={() => (ed = null)} onsupprimer={effacer} />

<style>
  .outils { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 12px; }
  .outils .puce { min-height: 40px; }
  .feuille { padding: 20px 20px 24px; border-radius: 16px; border: 1px solid var(--trait); border-bottom: 4px solid var(--trait); background: var(--carte-papier); min-height: 340px; font-family: var(--serif); font-size: 17px; line-height: 1.55; overflow-wrap: anywhere; }
  .feuille :global(h1) { font-size: 27px; line-height: 1.15; margin: 0 0 12px; }
  .feuille :global(h2) { font-size: 20px; margin: 20px 0 6px; }
  .feuille :global(p) { margin: 8px 0; }
  .feuille :global(ol), .feuille :global(ul) { margin: 6px 0; padding-left: 22px; }
  .feuille :global(img), .feuille :global(video) { max-width: 100%; }
  .signature { text-align: right; font-style: italic; color: var(--gris); }
  .vide { display: flex; flex-direction: column; justify-content: center; align-items: center; text-align: center; }
  .vide .sf { font-size: 22px; }
  .tourner { display: flex; justify-content: space-between; align-items: center; margin: 12px 0 4px; font-size: 14px; color: var(--gris); font-variant-numeric: tabular-nums; }
  .rond-p { width: 48px; height: 48px; border-radius: 50%; border: 1px solid var(--trait); background: none; color: var(--encre); font-size: 24px; line-height: 1; }
  .rond-p:disabled { opacity: 0.35; }
  .sommaire { list-style: none; margin: 10px 0; padding: 0; max-height: 50dvh; overflow-y: auto; }
  .sommaire button { display: flex; gap: 14px; align-items: center; width: 100%; min-height: 58px; padding: 8px 0; background: none; border: 0; border-bottom: 1px solid var(--trait); color: var(--encre); text-align: left; }
  .num { flex: none; width: 28px; font-family: var(--serif); font-size: 20px; color: var(--gris); }
  .corps { display: flex; flex-direction: column; min-width: 0; }
  .corps .sf { font-size: 18px; overflow-wrap: anywhere; }
  small { font-size: 12px; color: var(--gris); }
</style>
