<script lang="ts">
  // Une rencontre du cahier : « Amen » juste après, puis relecture, correction et partage (spec §21).
  import { LIVRES } from '@core/bible.ts';
  import { routeur } from '../../routeur.svelte.ts';
  import { aujourdhui } from '../../data/temps.svelte.ts';
  import Coque from '../commun/Coque.svelte';
  import Heures from './Heures.svelte';
  import VoletPartage from './VoletPartage.svelte';
  import { ajuste } from './ajuste.ts';
  import { enregistrer, rencontre, supprimer } from './etat.svelte.ts';
  import { GENRES, aPrier, changerPoint, nettoyerBlocs, nomGenre, refBloc, titreRefs, trier, type Genre, type Rencontre } from './modele.ts';
  import { duree, ligneHeures, versTexte } from './texte.ts';
  import { jourLong } from './dates.ts';

  let { id }: { id: string } = $props();
  const r = $derived(rencontre(id));
  const amen = $derived(routeur.params.has('amen'));
  let partage = $state(false);
  let corrige = $state(false);
  let heures = $state(false);
  let confirme = $state(false);

  const changer = (patch: Partial<Rencontre>) => { if (r) enregistrer({ ...r, ...patch }); };
  const suivant = (g: Genre): Genre => GENRES[(GENRES.findIndex((x) => x.id === g) + 1) % GENRES.length].id;
  function finCorrection() {
    if (r) changer({ blocs: nettoyerBlocs(r.blocs) });
    corrige = false; confirme = false;
  }
  function effacer() {
    if (!r) return;
    supprimer(r);
    routeur.aller('/rdqd/cahier', true);
  }
  const vus = $derived(r ? aPrier(r.blocs) : []);
</script>

{#if !r}
  <Coque titre="Introuvable." retour="/rdqd/cahier" action={{ label: 'Voir le cahier', onclick: () => routeur.aller('/rdqd/cahier', true) }}>
    <p class="discret">Cette rencontre n’est plus dans le cahier.</p>
  </Coque>
{:else if amen}
  <Coque titre="Amen." surtitre={jourLong(r.jour)} secondaire={{ label: 'Partager ma méditation', onclick: () => (partage = true) }} action={{ label: 'Terminer', onclick: () => routeur.aller('/rdqd', true) }}>
    <p class="grand">{ligneHeures(r)} avec Dieu</p>
    {#if routeur.params.has('oubliee')}<p class="discret">Rien n’avait bougé depuis plusieurs heures : la fin retenue est celle de ta dernière action.</p>{/if}
    <button type="button" class="lien gris" aria-expanded={heures} onclick={() => (heures = !heures)}>Corriger l’heure</button>
    {#if heures}<Heures {r} />{/if}
    <p class="discret note">{r.saisie ? `${duree(r.secondes)} et une rencontre notées dans ton rapport (DDEWG).` : 'La page est dans ton cahier. Le point DDEWG est absent du rapport : le temps n’y est pas noté.'}</p>
    {#if vus.length}
      <section>
        <p class="rubrique">Ce que tu as vu</p>
        <div class="filets">{#each vus as v (v.point.id)}<div class="vu"><span class="rubrique">{v.ref}</span><p>{v.point.t}</p></div>{/each}</div>
      </section>
    {/if}
    {#if r.pas}
      <section><p class="rubrique">Ce que tu vas faire{r.pasJour && r.pasJour > aujourdhui() ? ', demain' : ', aujourd’hui'}</p><p class="ecriture">{r.pas}</p></section>
    {/if}
    {#if r.reprise}<p class="discret">La prochaine fois : {LIVRES[r.reprise.l].nom} {r.reprise.c}{r.reprise.v > 1 ? `, verset ${r.reprise.v}` : ''}</p>{/if}
    <VoletPartage ouvert={partage} texte={versTexte(r)} onfermer={() => (partage = false)} />
  </Coque>
{:else}
  <Coque titre={titreRefs(r.blocs) || 'Page libre'} surtitre={jourLong(r.jour) + ' ' + r.jour.slice(0, 4)} retour="/rdqd/cahier"
    secondaire={{ label: corrige ? 'Fin de la correction' : 'Corriger', onclick: () => (corrige ? finCorrection() : (corrige = true)) }}
    action={{ label: 'Partager', onclick: () => (partage = true) }}>
    <p class="discret">{ligneHeures(r)}</p>
    {#if corrige}<Heures {r} />{/if}
    {#if corrige && r.libre}
      <textarea class="champ" aria-label="Texte libre" value={r.libre} use:ajuste={r.libre} oninput={(e) => changer({ libre: e.currentTarget.value })}></textarea>
    {:else if r.libre}<p class="libre">{r.libre}</p>{/if}

    {#each trier(r.blocs) as b (b.id)}
      <article>
        {#if r.blocs.length > 1}<h2>{refBloc(b)}</h2>{/if}
        {#if b.cite}<p class="ecriture cite">« {b.cite} »</p>{/if}
        <ol>
          {#each b.points as p, i (p.id)}
            <li>
              <span class="num">{i + 1}.</span>
              {#if corrige}
                <div class="corps">
                  <textarea class="champ" aria-label={`Point ${i + 1} de ${refBloc(b)}`} rows="1" value={p.t} use:ajuste={p.t} oninput={(e) => changer({ blocs: changerPoint(r.blocs, p.id, { t: e.currentTarget.value }) })}></textarea>
                  <div class="outils">
                    <button type="button" class="puce" onclick={() => changer({ blocs: changerPoint(r.blocs, p.id, { g: suivant(p.g) }) })}>{nomGenre(p.g)}</button>
                    <button type="button" class="puce" aria-label="Point clé" aria-pressed={p.cle} onclick={() => changer({ blocs: changerPoint(r.blocs, p.id, { cle: !p.cle }) })}>★</button>
                  </div>
                </div>
              {:else}
                <p class="t">{#if p.g !== 'point'}<em>{nomGenre(p.g)} :</em>{' '}{/if}{p.t}{p.cle ? ' ★' : ''}</p>
              {/if}
            </li>
          {/each}
        </ol>
      </article>
    {/each}

    {#if corrige}
      <label class="rubrique" for="rdqd-p">Ta prière</label>
      <textarea id="rdqd-p" class="champ" value={r.priere} use:ajuste={r.priere} oninput={(e) => changer({ priere: e.currentTarget.value })}></textarea>
    {:else}
      {#if r.priere}<section><p class="rubrique">Ta prière</p><p class="libre">{r.priere}</p></section>{/if}
      {#if r.pas}<section><p class="rubrique">Ton pas d’obéissance</p><p class="libre">{r.pas}</p></section>{/if}
    {/if}

    {#if corrige}
      <div class="efface">
        {#if confirme}
          <p>Supprimer définitivement cette page{r.saisie ? ' et son temps dans le rapport' : ''} ?</p>
          <button type="button" class="lien rouge" onclick={effacer}>Oui, supprimer</button>
          <button type="button" class="lien" onclick={() => (confirme = false)}>Garder</button>
        {:else}
          <button type="button" class="lien gris" onclick={() => (confirme = true)}>Supprimer cette rencontre</button>
        {/if}
      </div>
    {/if}
    <VoletPartage ouvert={partage} texte={versTexte(r)} onfermer={() => (partage = false)} />
  </Coque>
{/if}

<style>
  .grand { font-family: var(--serif); font-size: 26px; line-height: 1.3; }
  .lien { min-height: 44px; }
  .note { margin-bottom: 24px; }
  section { margin-bottom: 22px; }
  .vu { padding: 12px 0; }
  .vu p { font-family: var(--serif); font-size: 19px; line-height: 1.45; margin-top: 4px; white-space: pre-wrap; overflow-wrap: anywhere; }
  .libre { white-space: pre-wrap; overflow-wrap: anywhere; font-size: 16px; line-height: 1.55; margin: 8px 0; }
  article { border-top: 1px solid var(--encre); padding-top: 14px; margin: 18px 0; }
  h2 { font-size: 24px; margin-bottom: 6px; }
  .cite { margin-bottom: 8px; }
  ol { list-style: none; margin: 0; padding: 0; }
  li { display: flex; gap: 10px; border-top: 1px solid var(--trait); padding: 10px 0; }
  .num { flex: none; min-width: 20px; color: var(--gris); font-size: 14px; padding-top: 2px; }
  .t { flex: 1; min-width: 0; font-size: 16px; line-height: 1.5; white-space: pre-wrap; overflow-wrap: anywhere; }
  .t em { font-style: normal; color: var(--gris); }
  .corps { flex: 1; min-width: 0; }
  .outils { display: flex; gap: 8px; justify-content: flex-end; margin-top: 6px; }
  .outils .puce { min-height: 44px; min-width: 44px; }
  .efface { margin-top: 30px; display: flex; flex-wrap: wrap; gap: 4px 20px; align-items: center; }
  .rouge { color: var(--rouge); }
</style>
