<script lang="ts">
  // Ce qui attend, un à la fois : « J'ai prié », ou « Il a répondu » et l'on revient remercier.
  import { onMount, untrack } from 'svelte';
  import Ciel from '../../composants/Ciel.svelte';
  import Chaine from '../../composants/Chaine.svelte';
  import Verset from '../../composants/Verset.svelte';
  import { VERSETS } from '../../contenu.ts';
  import { aujourdhui } from '../../../../data/temps.svelte.ts';
  import { ajouterLigne, ajouterSujet, ecrirePersonne, ecrireSujet, jourPriere, personnes, sujets } from '../../magasin.svelte.ts';
  import { attendu, basculerPorte, file, joursJusqua, pluriel, type Porte } from '../../logique.ts';
  import { changer, ui } from '../../etat.svelte.ts';
  import { nouvelId } from '@core/ids.ts';

  let { geste = $bindable() }: { geste: { label: string; faire: () => void } | null } = $props();
  const jour = $derived(aujourdhui());
  // La file est figée à l'arrivée : rien ne saute sous le doigt. Les nouveaux sujets s'ajoutent au bout.
  const ordre = untrack(() => file(sujets(), personnes()).filter((p) => attendu(p, aujourdhui()) || ui.priere!.portes.includes(p.id)).map((p) => p.id));
  let ajouts = $state<string[]>([]);
  const tous = $derived(file(sujets(), personnes()));
  const liste = $derived([...ordre, ...ajouts].flatMap((id) => tous.filter((p) => p.id === id)));
  const prie = (p: Porte) => ui.priere!.portes.includes(p.id);
  let choisi = $state<string | null>(null);
  const courant = $derived(liste.find((p) => p.id === choisi) ?? liste.find((p) => !prie(p)) ?? liste.at(-1) ?? null);
  let repondu = $state<{ texte: string; jours: number } | null>(null);
  let nouveau = $state(''), ajoute = $state('');

  function prier() {
    const c = courant;
    if (!c) return;
    const s = sujets().find((x) => x.id === c.id), p = personnes().find((x) => x.id === c.id);
    if (s && !s.porte.includes(jour)) ecrireSujet(basculerPorte(s, jour));
    if (p && !p.porte.includes(jour)) ecrirePersonne(basculerPorte(p, jour));
    changer({ portes: [...ui.priere!.portes.filter((i) => i !== c.id), c.id] });
    choisi = null;
  }
  function exaucer() {
    const s = sujets().find((x) => x.id === courant?.id);
    if (!s) return;
    ecrireSujet({ ...s, exauce: jour });
    repondu = { texte: s.texte, jours: joursJusqua(s.cree, jour) };
  }
  function remercier() {
    const cle = `libre.${nouvelId()}`;
    ajouterLigne(`Tu as répondu : ${repondu!.texte}`, cle, jourPriere());
    changer({ mercis: [...ui.priere!.mercis, cle] });
    repondu = null;
    choisi = null;
  }
  function ajouter(e: Event) {
    e.preventDefault();
    const s = ajouterSujet(nouveau);
    if (!s) return;
    ajouts = [...ajouts, s.id];
    ajoute = `✓ ${s.texte} : porté dès aujourd’hui`;
    nouveau = '';
  }

  $effect(() => {
    geste = repondu ? { label: 'Revenir remercier', faire: remercier } : courant && !prie(courant) ? { label: 'J’ai prié', faire: prier } : null;
  });
  onMount(() => () => { geste = null; });
</script>

{#if repondu}
  <div class="haut"><Chaine jours={repondu.jours} /></div>
  <h2 class="centre">Il a répondu.</h2>
  <p class="centre texte">{repondu.texte}, après {pluriel(repondu.jours, 'jour')}</p>
  <div class="verset"><Verset verset={VERSETS.exauce} /></div>
{:else}
  {#if courant}
    <Ciel n={courant.porte.length} taille={300} r0={72} rmax={5} fantome={24} etiquette={pluriel(courant.porte.length, 'jour') + ' portés'} centre={String(courant.porte.length)} sous="jours portés" grand={54} />
    {#if courant.qui}<h2 class="centre">{courant.qui}</h2>{/if}
    <p class="centre texte" class:seul={!courant.qui}>{courant.texte}</p>
    {#if prie(courant)}<p class="centre petit">✓ Porté</p>{/if}
    {#if liste.length > 1}
      <div class="pastilles">
        {#each liste as p (p.id)}<button type="button" aria-label={p.qui || p.texte} aria-current={p.id === courant.id} class:prie={prie(p)} onclick={() => (choisi = p.id)}><i></i></button>{/each}
      </div>
    {/if}
    {#if courant.genre === 'sujet'}<button type="button" class="puce repondu" onclick={exaucer}>✓ Il a répondu</button>{/if}
  {:else}
    <div class="rien"><h2 class="centre">Rien à porter.</h2><p class="centre texte">Écris ce que tu veux Lui demander.</p></div>
  {/if}
  <form class="pousse" onsubmit={ajouter}><input class="ligne-ecrite" aria-label="Un autre sujet" placeholder="+ Un autre sujet" enterkeyhint="done" bind:value={nouveau} /></form>
  <p class="petit ajoute" aria-live="polite">{ajoute}</p>
{/if}

<style>
  h2 { margin: 12px 0 0; font-family: var(--serif); font-weight: 500; font-size: 40px; line-height: 1.05; overflow-wrap: anywhere; }
  .texte { margin: 6px 0 0; font-family: var(--serif); font-size: 21px; color: var(--gris); overflow-wrap: anywhere; }
  .seul { margin-top: 16px; font-size: 28px; color: var(--encre); }
  .pastilles { display: flex; flex-wrap: wrap; justify-content: center; margin-top: 8px; }
  .pastilles button { min-width: 20px; height: 32px; background: none; border: 0; padding: 0 4px; display: flex; align-items: center; justify-content: center; }
  i { display: block; width: 8px; height: 8px; border-radius: 4px; background: var(--trait); }
  .prie i { background: var(--moyen); }
  [aria-current='true'] i { width: 26px; background: var(--encre); }
  .repondu { align-self: center; margin-top: 6px; min-height: 40px; font-weight: 600; flex: none; }
  .rien { padding: 60px 0; }
  form { flex: none; padding-top: 10px; }
  .ajoute { min-height: 18px; margin: 4px 0 0; }
  .haut { margin-top: 16px; }
  .verset { margin-top: 24px; }
</style>
