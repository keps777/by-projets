<script lang="ts">
  // Un livre : ses chapitres en tuiles, le chapitre choisi et ses rencontres (spec §21).
  import { LIVRES } from '@core/bible.ts';
  import { routeur } from '../../routeur.svelte.ts';
  import { chargerLivre } from '../../data/actions/bible.ts';
  import Coque from '../commun/Coque.svelte';
  import Entete from './Entete.svelte';
  import Entree from './Entree.svelte';
  import { onglets } from './onglets.ts';
  import { enCours, projets, rencontres, versionChoisie } from './etat.svelte.ts';
  import { proposer, zones } from './suite.ts';
  import { nbPoints, titreRefs } from './modele.ts';
  import { dureeLisible, versetsCouverts } from './vue.ts';

  let { l }: { l: number } = $props();
  const livre = $derived(LIVRES[l]);
  const tout = $derived(rencontres());
  const fait = $derived(zones(tout));
  const ici = $derived(proposer(tout, projets()).lieu);
  const medite = (c: number) => fait.has(`${l}.${c}`);
  const premier = () => Array.from({ length: LIVRES[l]?.chapitres ?? 0 }, (_, i) => i + 1).find((c) => !medite(c)) ?? 1;
  const demande = Number(routeur.params.get('c') ?? 0);
  let choisi = $state<number | null>(demande >= 1 ? demande : null);
  const c = $derived(livre ? Math.min(livre.chapitres, choisi ?? (ici.l === l ? ici.c : premier())) : 1);
  const pages = $derived(fait.get(`${l}.${c}`) ?? []);

  let chapitres = $state<string[][] | null>(null);
  $effect(() => { if (livre) void chargerLivre(versionChoisie(), l).then((t) => { chapitres = t; }).catch(() => {}); });
  const nb = $derived(chapitres?.[c - 1]?.length ?? 0);
  const couverts = $derived(versetsCouverts(pages, l, c, nb));

  let detail = $state<HTMLElement>();
  function choisir(n: number) {
    choisi = n; routeur.definir('c', String(n));
    requestAnimationFrame(() => detail?.scrollIntoView({ block: 'nearest' }));
  }
  function mediter() {
    if (!enCours.b) enCours.demarrer({ lieu: { l, c, v: ici.l === l && ici.c === c ? ici.v : 1 }, etape: 0 });
    routeur.aller('/rdqd/rencontre');
  }
  const action = $derived({ label: enCours.b ? 'Reprendre la rencontre' : `Méditer le chapitre ${c}`, onclick: mediter });
  const passages = (n: number, p: number) => `${n} passage${n > 1 ? 's' : ''} · ${p} point${p > 1 ? 's' : ''}`;
</script>

{#if !livre}
  <Coque titre="Introuvable" retour="/rdqd/bible" action={{ label: 'Ma Bible', onclick: () => routeur.aller('/rdqd/bible', true) }}>
    <p class="discret">Ce livre n’existe pas.</p>
  </Coque>
{:else}
  <Coque titre={livre.nom} {action} onglets={onglets('bible')}>
    <Entete retour="Ma Bible" repli="/rdqd/bible" titre={livre.nom} />
    <div class="tuiles">
      {#each { length: livre.chapitres } as _, i (i)}
        {@const n = i + 1}
        <button type="button" class:plein={medite(n)} class:ici={ici.l === l && ici.c === n} aria-pressed={c === n}
          aria-label={`${livre.nom} ${n}${medite(n) ? ', médité' : ''}${ici.l === l && ici.c === n ? ', tu es ici' : ''}`} onclick={() => choisir(n)}>{n}</button>
      {/each}
    </div>

    <div class="detail" bind:this={detail}>
      <section class="r-carte chapitre">
        <h2>Chapitre {c}</h2>
        {#if nb}
          <div class="versets" aria-hidden="true">{#each { length: nb } as _, i (i)}<i class:plein={couverts.has(i + 1)}></i>{/each}</div>
          <p class="compte"><span>verset 1</span><span>{couverts.size} sur {nb}</span></p>
        {/if}
      </section>
      {#each pages as r (r.id)}
        {@const ici_ = r.blocs.filter((b) => b.l === l && b.c === c)}
        <Entree href={`/rdqd/page/${r.id}`} jour={r.jour} titre={titreRefs(ici_)} sous={passages(ici_.length, nbPoints(ici_))} droite={r.secondes ? dureeLisible(r.secondes) : ''} />
      {:else}
        <p class="discret">Pas encore médité.</p>
      {/each}
    </div>
  </Coque>
{/if}

<style>
  .tuiles { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 9px 7px; }
  .tuiles button { min-height: 58px; padding: 0; box-sizing: border-box; border-radius: 5px 10px 10px 5px; border: 1px solid var(--trait); border-bottom: 4px solid var(--ombre); background: var(--carte-papier); color: var(--gris); font-family: var(--serif); font-size: 21px; }
  .tuiles button.plein { background: var(--encre); border-color: var(--encre); border-bottom-color: var(--gris); color: var(--papier); }
  .tuiles button.ici { background: var(--rouge); border-color: var(--rouge); border-bottom-color: var(--encre); color: var(--papier); transform: translateY(-5px); }
  .tuiles button[aria-pressed='true'] { outline: 2px solid var(--encre); outline-offset: 2px; }
  .detail { display: flex; flex-direction: column; gap: 10px; margin-top: 26px; }
  .chapitre { padding: 16px 18px; }
  h2 { font-size: 24px; }
  .versets { display: flex; flex-wrap: wrap; align-items: flex-end; gap: 3px; margin-top: 12px; }
  .versets i { flex: 1 1 8px; max-width: 14px; height: 12px; border-radius: 2px; background: var(--trait); }
  .versets i.plein { height: 20px; background: var(--encre); }
  .compte { display: flex; justify-content: space-between; margin-top: 6px; font-size: 12px; color: var(--gris); }
</style>
