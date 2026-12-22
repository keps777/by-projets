<script lang="ts">
  // Les zones de la Bible déjà méditées (spec §21).
  import { LIVRES } from '@core/bible.ts';
  import { routeur } from '../../routeur.svelte.ts';
  import Coque from '../commun/Coque.svelte';
  import { onglets } from './onglets.ts';
  import { enCours, projets, rencontres } from './etat.svelte.ts';
  import { proposer, zones } from './suite.ts';
  import { nbPoints, titreRefs } from './modele.ts';
  import { jourMois } from './dates.ts';

  const tout = $derived(rencontres());
  const fait = $derived(zones(tout));
  const ici = $derived(proposer(tout, projets()).lieu);
  let nouveau = $state(Number(routeur.params.get('t') ?? '1') === 1);
  let ouvert = $state<number | null>(routeur.params.has('l') ? Number(routeur.params.get('l')) : null);
  let chapitre = $state<number | null>(routeur.params.has('c') ? Number(routeur.params.get('c')) : null);

  const livres = $derived(LIVRES.map((x, l) => ({ ...x, l })).filter((x) => (nouveau ? x.l >= 39 : x.l < 39)));
  const combien = (l: number) => Array.from({ length: LIVRES[l].chapitres }, (_, i) => i + 1).filter((c) => fait.has(`${l}.${c}`)).length;
  const total = $derived(fait.size);
  const pages = $derived(ouvert != null && chapitre != null ? (fait.get(`${ouvert}.${chapitre}`) ?? []) : []);

  function testament(n: boolean) { nouveau = n; ouvert = null; chapitre = null; routeur.definir('t', n ? '1' : '0'); routeur.definir('l', null); routeur.definir('c', null); }
  function livre(l: number) { ouvert = ouvert === l ? null : l; chapitre = null; routeur.definir('l', ouvert == null ? null : String(ouvert)); routeur.definir('c', null); }
  let detail = $state<HTMLElement>();
  function choisir(c: number) {
    chapitre = c; routeur.definir('c', String(c));
    requestAnimationFrame(() => detail?.scrollIntoView({ block: 'nearest' }));
  }
  function mediter() {
    if (ouvert == null || chapitre == null) return;
    enCours.demarrer({ lieu: { l: ouvert, c: chapitre, v: 1 }, etape: 0 });
    routeur.aller('/rdqd/rencontre');
  }
  const action = $derived(ouvert != null && chapitre != null
    ? { label: enCours.b ? 'Reprendre la rencontre' : `Méditer ${LIVRES[ouvert].nom} ${chapitre}`, onclick: mediter } : null);
</script>

<Coque titre="Parcourir." surtitre="Ma Bible méditée" {action} onglets={onglets('bible')}>
  <p class="discret">{total ? `${total} chapitre${total > 1 ? 's' : ''} médité${total > 1 ? 's' : ''}.` : 'Chaque chapitre médité se remplit ici.'} <span class="legende"><i class="plein"></i> médité <i class="ici"></i> tu en es là</span></p>
  <div class="choix">
    <button type="button" class="puce" aria-pressed={!nouveau} onclick={() => testament(false)}>Ancien Testament</button>
    <button type="button" class="puce" aria-pressed={nouveau} onclick={() => testament(true)}>Nouveau Testament</button>
  </div>
  <div class="filets">
    {#each livres as x (x.l)}
      {@const n = combien(x.l)}
      <div>
        <button type="button" class="livre" aria-expanded={ouvert === x.l} aria-label={`${x.nom}, ${n} chapitre${n > 1 ? 's' : ''} sur ${x.chapitres} médité${n > 1 ? 's' : ''}`} onclick={() => livre(x.l)}>
          <span class="nom">{x.nom}<small>{n ? `${n}/${x.chapitres}` : ''}</small></span>
          {#if ouvert !== x.l}
            <span class="points" aria-hidden="true">{#each { length: x.chapitres } as _, i (i)}<i class:plein={fait.has(`${x.l}.${i + 1}`)} class:ici={ici.l === x.l && ici.c === i + 1}></i>{/each}</span>
          {/if}
        </button>
        {#if ouvert === x.l}
          <div class="grille">
            {#each { length: x.chapitres } as _, i (i)}
              <button type="button" class:plein={fait.has(`${x.l}.${i + 1}`)} class:ici={ici.l === x.l && ici.c === i + 1} aria-pressed={chapitre === i + 1} aria-label={`${x.nom} ${i + 1}${fait.has(`${x.l}.${i + 1}`) ? ', médité' : ''}`} onclick={() => choisir(i + 1)}>{i + 1}</button>
            {/each}
          </div>
          {#if chapitre != null}
            <div class="detail" bind:this={detail}>
              <p class="rubrique">{x.nom} {chapitre}</p>
              {#each pages as r (r.id)}
                <a class="rang" href={`/rdqd/page/${r.id}`}><span>{jourMois(r.jour)} {r.jour.slice(0, 4)} · {titreRefs(r.blocs)}</span><span class="discret">{nbPoints(r.blocs)} pt</span></a>
              {:else}
                <p class="discret">Pas encore médité.</p>
              {/each}
            </div>
          {/if}
        {/if}
      </div>
    {/each}
  </div>
</Coque>

<style>
  .legende { white-space: nowrap; }
  .legende i { display: inline-block; width: 8px; height: 8px; margin: 0 2px 0 8px; }
  i.plein { background: var(--encre); }
  .legende i.ici { border: 1.5px solid var(--rouge); box-sizing: border-box; }
  .choix { display: flex; gap: 8px; margin: 14px 0; }
  .choix .puce { min-height: 44px; flex: 1; padding: 0 8px; }
  .livre { display: flex; flex-direction: column; gap: 6px; width: 100%; min-height: 52px; justify-content: center; text-align: left; background: none; border: 0; padding: 10px 0; color: var(--encre); }
  .nom { display: flex; justify-content: space-between; font-size: 16px; }
  small { color: var(--gris); font-size: 13px; }
  .points { display: flex; flex-wrap: wrap; gap: 2px; }
  .points i { width: 6px; height: 6px; background: var(--trait); }
  .points i.plein { background: var(--encre); }
  .points i.ici { background: var(--rouge); }
  .grille { display: grid; grid-template-columns: repeat(auto-fill, minmax(46px, 1fr)); gap: 6px; padding-bottom: 14px; }
  .grille button { min-height: 44px; border: 1px solid var(--trait); border-radius: 10px; background: none; color: var(--encre); font-size: 15px; }
  .grille button.plein { background: var(--encre); border-color: var(--encre); color: var(--papier); }
  .grille button.ici { border: 2.5px solid var(--rouge); }
  .grille button[aria-pressed='true'] { outline: 2px solid var(--encre); outline-offset: 2px; }
  .detail { padding-bottom: 14px; }
  .rang { text-decoration: none; color: var(--encre); }
</style>
