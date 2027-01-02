<script lang="ts">
  // Une page du cahier : « Amen » juste après, puis relecture, correction et partage (spec §21).
  import { LIVRES } from '@core/bible.ts';
  import { routeur } from '../../routeur.svelte.ts';
  import { aujourdhui } from '../../data/temps.svelte.ts';
  import { dire } from '../../ui/toast.svelte.ts';
  import Volet from '../../ui/Volet.svelte';
  import { magasin } from '../../data/magasin.svelte.ts';
  import Coque from '../commun/Coque.svelte';
  import Entete from './Entete.svelte';
  import Heures from './Heures.svelte';
  import VoletPartage from './VoletPartage.svelte';
  import Cite from './Cite.svelte';
  import { onglets } from './onglets.ts';
  import { ajuste } from './ajuste.ts';
  import { enregistrer, rencontre, supprimer } from './etat.svelte.ts';
  import { GENRES, aPrier, changerPoint, nomGenre, refBloc, trier, type Genre, type Rencontre } from './modele.ts';
  import { duree, ligneHeures, versTexte } from './texte.ts';
  import { jourLong } from './dates.ts';
  import { finirCorrection, heuresLisibles } from './vue.ts';

  let { id }: { id: string } = $props();
  const r = $derived(rencontre(id));
  const amen = $derived(routeur.params.has('amen'));
  // Depuis qu'une rencontre a sa page au cahier « RDQD », c'est elle qu'on ouvre (spec §21).
  $effect(() => { if (r?.note && magasin.trouver('notes', r.note)) routeur.aller(`/rdqd/cahier?p=${r.note}`, true); });
  let partage = $state(false);
  let menu = $state(false);
  let corrige = $state(false);
  let heures = $state(false);
  let confirme = $state(false);
  // Les passages sans aucun point avant la correction (texte collé) ne doivent pas disparaître avec elle.
  let sansPoint = new Set<string>();

  const changer = (patch: Partial<Rencontre>) => { if (r) enregistrer({ ...r, ...patch }); };
  const suivant = (g: Genre): Genre => GENRES[(GENRES.findIndex((x) => x.id === g) + 1) % GENRES.length].id;
  function corriger() {
    if (!r) return;
    sansPoint = new Set(r.blocs.filter((b) => !b.points.length).map((b) => b.id));
    corrige = true; menu = false; confirme = false;
  }
  function finCorrection() {
    if (r) changer({ blocs: finirCorrection(r.blocs, sansPoint) });
    corrige = false; heures = false;
  }
  function effacer() {
    if (!r) return;
    supprimer(r);
    routeur.aller('/rdqd/cahier', true);
  }
  async function copier() {
    if (!r) return;
    try { await navigator.clipboard.writeText(versTexte(r)); dire('Méditation copiée'); } catch { partage = true; }
  }
  async function envoyer() {
    if (!r) return;
    if (!navigator.share) { partage = true; return; }
    try { await navigator.share({ text: versTexte(r) }); } catch { /* envoi annulé */ }
  }
  const vus = $derived(r ? aPrier(r.blocs) : []);
  const titre = $derived(!r ? '' : jourLong(r.jour) + (r.jour.slice(0, 4) === aujourdhui().slice(0, 4) ? '' : ` ${r.jour.slice(0, 4)}`));
</script>

{#if !r}
  <Coque titre="Introuvable" retour="/rdqd/cahier" action={{ label: 'Voir le cahier', onclick: () => routeur.aller('/rdqd/cahier', true) }}>
    <p class="discret">Cette rencontre n’est plus dans le cahier.</p>
  </Coque>
{:else if amen}
  <Coque titre="Amen" surtitre={jourLong(r.jour)} secondaire={{ label: 'Partager ma méditation', onclick: () => (partage = true) }} action={{ label: 'Terminer', onclick: () => routeur.aller('/rdqd', true) }}>
    <p class="grand">{ligneHeures(r)} avec Dieu</p>
    {#if routeur.params.has('oubliee')}<p class="discret">Rien n’avait bougé depuis plusieurs heures : la fin retenue est celle de ta dernière action.</p>{/if}
    <button type="button" class="pilule" aria-expanded={heures} onclick={() => (heures = !heures)}>Corriger l’heure <span aria-hidden="true">✎</span></button>
    {#if heures}<Heures {r} />{/if}
    <p class="discret note">{r.saisie ? `${duree(r.secondes)} et une rencontre notées dans ton rapport (DDEWG).` : 'La page est dans ton cahier. Le point DDEWG est absent du rapport : le temps n’y est pas noté.'}</p>
    {#if vus.length}
      <section class="r-carte papier">
        <p class="rubrique">Ce que tu as vu</p>
        <div class="filets">{#each vus as v (v.point.id)}<div class="vu"><span class="rubrique">{v.ref}</span><p>{v.point.t}</p></div>{/each}</div>
      </section>
    {/if}
    {#if r.pas}
      <section class="r-carte papier"><p class="rubrique">Ce que tu vas faire{r.pasJour && r.pasJour > aujourdhui() ? ', demain' : ', aujourd’hui'}</p><p class="ecriture">{r.pas}</p></section>
    {/if}
    {#if r.reprise}<p class="discret">La prochaine fois : {LIVRES[r.reprise.l].nom} {r.reprise.c}{r.reprise.v > 1 ? `, verset ${r.reprise.v}` : ''}</p>{/if}
    <VoletPartage ouvert={partage} texte={versTexte(r)} onfermer={() => (partage = false)} />
  </Coque>
{:else}
  <Coque {titre} onglets={onglets('cahier')}
    action={corrige ? { label: 'Fin de la correction', onclick: finCorrection } : { label: 'Envoyer', onclick: envoyer }}
    secondaire={corrige ? null : { label: 'Copier', onclick: copier }}>
    <span class="rdqd-cote" hidden></span>
    <Entete retour="Cahier" repli="/rdqd/cahier" {titre}>
      {#snippet droite()}<button type="button" class="menu" aria-label="Corriger ou supprimer" onclick={() => (menu = true)}>···</button>{/snippet}
    </Entete>
    <button type="button" class="pilule haut" aria-expanded={heures || corrige} onclick={() => (heures = !heures)}>{heuresLisibles(r) || 'Ajouter l’heure'} <span aria-hidden="true">✎</span></button>
    {#if heures || corrige}<Heures {r} />{/if}

    <div class="pile">
      <span class="dessous bas"></span><span class="dessous milieu"></span>
      <article class="feuille">
        {#if corrige && r.libre}
          <textarea class="champ" aria-label="Texte libre" value={r.libre} use:ajuste={r.libre} oninput={(e) => changer({ libre: e.currentTarget.value })}></textarea>
        {:else if r.libre}<p class="libre">{r.libre}</p>{/if}

        {#each trier(r.blocs) as b (b.id)}
          <section>
            <h2>{refBloc(b)}</h2>
            {#if b.cite}<Cite {b} />{/if}
            <ol>
              {#each b.points as p, i (p.id)}
                <li>
                  <span class="num">{i + 1}</span>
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
          </section>
        {/each}

        {#if corrige}
          <label class="rubrique" for="rdqd-p">Ta prière</label>
          <textarea id="rdqd-p" class="champ" value={r.priere} use:ajuste={r.priere} oninput={(e) => changer({ priere: e.currentTarget.value })}></textarea>
        {:else}
          {#if r.priere}<section><p class="rubrique">Ta prière</p><p class="libre">{r.priere}</p></section>{/if}
          {#if r.pas}<section><p class="rubrique">Ton pas d’obéissance</p><p class="libre">{r.pas}</p></section>{/if}
        {/if}
      </article>
    </div>

    <VoletPartage ouvert={partage} texte={versTexte(r)} onfermer={() => (partage = false)} />
    <Volet ouvert={menu} onfermer={() => { menu = false; confirme = false; }} label="Cette page">
      {#if confirme}
        <p>Supprimer définitivement cette page{r.saisie ? ' et son temps dans le rapport' : ''} ?</p>
        <button type="button" class="choix rouge" onclick={effacer}>Oui, supprimer</button>
        <button type="button" class="choix" onclick={() => (confirme = false)}>Garder</button>
      {:else}
        {#if !corrige}<button type="button" class="choix" onclick={corriger}>Corriger</button>{/if}
        <button type="button" class="choix" onclick={() => { menu = false; partage = true; }}>Voir le texte à partager</button>
        <button type="button" class="choix" onclick={() => (confirme = true)}>Supprimer cette rencontre</button>
      {/if}
    </Volet>
  </Coque>
{/if}

<style>
  .grand { font-family: var(--serif); font-size: 26px; line-height: 1.3; }
  .menu { min-width: 44px; min-height: 44px; padding: 0; background: none; border: 0; font-size: 22px; letter-spacing: 0.1em; color: var(--encre); }
  .pilule { display: inline-flex; align-items: center; gap: 10px; min-height: 44px; margin: 8px 0; padding: 0 14px; border-radius: 22px; border: 1px solid var(--trait); background: none; font-size: 14px; font-weight: 600; color: var(--encre); }
  .pilule span { color: var(--gris); }
  .haut { margin-top: -10px; }
  .note { margin-bottom: 20px; }
  .papier { padding: 16px 18px; margin-bottom: 14px; }
  .vu { padding: 12px 0; }
  .vu p { font-family: var(--serif); font-size: 19px; line-height: 1.45; margin-top: 4px; white-space: pre-wrap; overflow-wrap: anywhere; }
  .pile { position: relative; margin: 10px 0 14px; }
  .dessous { position: absolute; height: 30px; border-radius: 15px; }
  .dessous.bas { left: 10px; right: 10px; bottom: -12px; background: var(--moyen); }
  .dessous.milieu { left: 5px; right: 5px; bottom: -6px; background: var(--trait); border-bottom: 1px solid var(--papier); box-sizing: border-box; }
  .feuille { position: relative; display: flex; flex-direction: column; gap: 18px; padding: 18px 20px 20px; border-radius: 16px; border: 1px solid var(--trait); background: var(--carte-papier); }
  .libre { white-space: pre-wrap; overflow-wrap: anywhere; font-size: 15px; line-height: 1.5; margin-top: 4px; }
  h2 { font-size: 23px; }
  ol { list-style: none; margin: 4px 0 0; padding: 0; }
  li { display: flex; gap: 12px; margin-top: 7px; font-size: 15px; line-height: 1.4; }
  .num { flex: none; min-width: 12px; font-family: var(--serif); font-size: 17px; color: var(--gris); }
  .t { flex: 1; min-width: 0; white-space: pre-wrap; overflow-wrap: anywhere; }
  .t em { font-style: normal; color: var(--gris); }
  .corps { flex: 1; min-width: 0; }
  .outils { display: flex; gap: 8px; justify-content: flex-end; margin-top: 6px; }
  .outils .puce { min-height: 44px; min-width: 44px; }
  .choix { flex: none; min-height: 54px; border-radius: 16px; border: 1px solid var(--trait); background: none; font-size: 16px; font-weight: 600; color: var(--encre); }
  .rouge { color: var(--rouge); border-color: var(--rouge); }
</style>
