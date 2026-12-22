<script lang="ts">
  // En direct : on compte, rien d'autre. Aucune personne n'est notée ici (spec §33).
  import Coque from '../../commun/Coque.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { horloge } from '../../../data/temps.svelte.ts';
  import Dessin from '../composants/Dessin.svelte';
  import Introuvable from './Introuvable.svelte';
  import { annuler, compter, duree, permissionManque, terminee } from '../logique.ts';
  import { GENRES, type Compteur } from '../modele.ts';
  import { action, annulerDirect, changer, terminerSortie } from '../depot.ts';

  let { id }: { id: string } = $props();
  const a = $derived(action(id));
  const base = $derived(`/actions/action/${id}`);
  let confirme = $state(false);

  const ajouter = (c: Compteur) => changer(id, (x) => ({ ...x, direct: compter(x.direct, c) }));
  function commencer() {
    if (a && permissionManque(a) && !confirme) { confirme = true; return; }
    changer(id, (x) => ({ ...x, direct: { ...x.direct, debut: Date.now() } }));
  }
  function terminer() {
    terminerSortie(id);
    routeur.aller(`${base}/rapport`, true);
  }
</script>

{#if !a}<Introuvable />
{:else if terminee(a)}
  <Coque titre={a.nom} surtitre="Sortie terminée" retour={base} action={{ label: 'Voir le rapport', onclick: () => routeur.aller(`${base}/rapport`) }}>
    <p class="discret">Le compte est arrêté. Les nombres se corrigent dans le rapport.</p>
  </Coque>
{:else if a.direct.debut === null}
  <Coque titre={a.nom} surtitre="Prêts à partir" retour={base} action={{ label: confirme ? 'Commencer quand même' : 'Commencer la sortie', onclick: commencer }}>
    <p class="intro">Pendant la sortie, tu comptes les conversations, les décisions et les contacts d’un seul doigt. Aucun nom n’est demandé.</p>
    {#if permissionManque(a)}
      <p class="alerte" role={confirme ? 'alert' : undefined}><Dessin nom="medaille" /><span>L’autorisation n’est pas cochée. {GENRES[a.genre].rappel}</span></p>
      <a class="lien" href="{base}/preparer">Voir la liste</a>
    {/if}
  </Coque>
{:else}
  <div class="actions duo direct">
    <Coque titre={a.nom} surtitre="En direct · {duree(horloge.maintenant - a.direct.debut)}" retour={base}
      secondaire={{ label: '−1', desactive: !a.direct.dernier.length, onclick: () => changer(id, (x) => ({ ...x, direct: annuler(x.direct) })) }}
      action={{ label: 'Terminer la sortie', onclick: terminer }}>
      <div class="cadran">
        <svg viewBox="-172 -172 344 344" aria-hidden="true">
          <circle r="142" class="anneau" />
          {#each Array(60) as _, i (i)}<path d="M0 -156V{i % 5 ? -164 : -171}" transform="rotate({i * 6})" class="graduation" />{/each}
        </svg>
        <button type="button" class="gros" aria-label="Ajouter une conversation" onclick={() => ajouter('conversations')}>
          <b aria-live="polite">{a.direct.conversations}</b><span>conversation{a.direct.conversations > 1 ? 's' : ''}</span><small>touche pour +1</small>
        </button>
      </div>
      <div class="deux">
        {#each [['decisions', 'flamme', 'décision'], ['contacts', 'personnes', 'contact']] as const as [c, i, mot] (c)}
          <button type="button" class="carte-bloc compteur" aria-label="Ajouter un{c === 'decisions' ? 'e' : ''} {mot}" onclick={() => ajouter(c)}>
            <span class="haut"><Dessin nom={i} /><span class="plus">+</span></span>
            <b>{a.direct[c]}</b><span class="petit">{mot}{a.direct[c] > 1 ? 's' : ''}</span>
          </button>
        {/each}
      </div>
      <p class="note">Les personnes à recontacter, avec leur accord, se notent dans Winning.</p>
      {#if !a.direct.conversations && !a.direct.decisions && !a.direct.contacts}
        <button type="button" class="lien gris milieu" onclick={() => annulerDirect(id)}>Lancée par erreur : revenir en arrière</button>
      {/if}
    </Coque>
  </div>
{/if}

<style>
  .intro { margin: 0 0 16px; line-height: 1.5; }
  .alerte { display: flex; align-items: center; gap: 12px; margin: 0 0 8px; border: 1px dashed var(--gris); border-radius: 14px; padding: 12px 14px; }
  .alerte :global(svg) { flex: none; }
  :global(.actions.direct header .rubrique)::before { content: ''; display: inline-block; width: 9px; height: 9px; border-radius: 5px; background: var(--rouge); margin-right: 8px; }
  .cadran { position: relative; width: min(100%, 344px); aspect-ratio: 1; margin: -6px auto 18px; }
  svg { position: absolute; inset: 0; width: 100%; height: 100%; }
  .anneau { fill: none; stroke: var(--cadre); stroke-width: 10; }
  .graduation { stroke: var(--gris); stroke-width: 1; }
  .gros { position: absolute; inset: 12.5%; border-radius: 50%; border: 0; background: var(--encre); color: var(--papier); display: flex; flex-direction: column; align-items: center; justify-content: center; touch-action: manipulation; user-select: none; -webkit-user-select: none; }
  .gros:active { transform: scale(0.97); }
  .gros b { font-family: var(--serif); font-weight: 500; font-size: 108px; line-height: 1; }
  .gros span { font-size: 16px; font-weight: 600; }
  .gros small { font-size: 13px; margin-top: 8px; }
  .deux { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
  .compteur { display: flex; flex-direction: column; min-height: 164px; touch-action: manipulation; user-select: none; -webkit-user-select: none; }
  .haut { display: flex; justify-content: space-between; align-items: center; margin-bottom: auto; }
  .plus { width: 34px; height: 34px; border-radius: 17px; background: var(--encre); color: var(--papier); display: flex; align-items: center; justify-content: center; font-size: 22px; }
  .compteur b { font-family: var(--serif); font-weight: 500; font-size: 52px; line-height: 1.1; }
  .note { text-align: center; font-size: 13px; color: var(--gris); margin: 16px 0 0; }
  .milieu { display: block; margin: 6px auto 0; }
</style>
