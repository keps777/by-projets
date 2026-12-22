<script lang="ts">
  import { localVersUtc } from '@core/dates.ts';
  import Coque from '../../commun/Coque.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { aujourdhui, fuseau, horloge } from '../../../data/temps.svelte.ts';
  import Carte from '../composants/Carte.svelte';
  import Dessin from '../composants/Dessin.svelte';
  import LigneAction from '../composants/LigneAction.svelte';
  import Pas from '../composants/Pas.svelte';
  import Pastilles from '../composants/Pastilles.svelte';
  import Verset from '../composants/Verset.svelte';
  import VoletAction from '../composants/VoletAction.svelte';
  import { aConclure, aFaire, compteARebours, enDirect, equipe, horaire, jourLong, majuscule, pasCourant, prets, prochaine, quandEstCe, terminee } from '../logique.ts';
  import { VERSETS, type Action } from '../modele.ts';
  import { actions, membres } from '../depot.ts';
  import { onglets } from '../onglets.ts';

  let nouveau = $state(false);
  const toutes = $derived(actions());
  const jour = $derived(aujourdhui());
  const a = $derived(prochaine(toutes, jour));
  const restent = $derived(aConclure(toutes, jour));
  const gens = $derived(a ? equipe(a, membres()) : []);
  const rebours = $derived(a ? compteARebours(localVersUtc(a.jour, a.debut, fuseau()) - horloge.maintenant) : null);

  function bouton(x: Action): { label: string; onclick: () => void } {
    const base = `/actions/action/${x.id}`;
    const aller = (c: string) => () => routeur.aller(c);
    if (enDirect(x)) return { label: 'Reprendre le direct', onclick: aller(`${base}/direct`) };
    const p = pasCourant(x);
    if (p === 0) return { label: 'Prier', onclick: aller(`${base}?volet=prier`) };
    if (p === 1) return { label: 'Préparer la sortie', onclick: aller(`${base}/preparer`) };
    if (p === 2) return { label: 'Inviter', onclick: aller(`${base}?volet=inviter`) };
    return { label: 'Commencer la sortie', onclick: aller(`${base}/direct`) };
  }
  const nouvelle = { label: 'Nouvelle action', onclick: () => (nouveau = true) };
</script>

<div class="actions duo plus accueil">
  <Coque
    titre={a ? a.nom : toutes.length ? 'Et après ?' : 'Va vers eux.'}
    surtitre={a ? (enDirect(a) ? 'En direct' : quandEstCe(a.jour, jour)) : majuscule(jourLong(jour))}
    action={a ? bouton(a) : nouvelle} secondaire={a ? nouvelle : null} onglets={onglets('jour')}>
    <div class="contenu">
      <a class="rond agenda" href="/actions/calendrier" aria-label="Ouvrir le calendrier"><Dessin nom="calendrier" taille={20} /></a>
      <div class="pile">
        {#if a}
          <a class="plan" href="/actions/action/{a.id}" aria-label="Le chemin de {a.nom}"><Carte rdv={a.rdv} lieu={a.lieu} /></a>
          <a class="billet" href="/actions/action/{a.id}">
            <span class="reste"><b>{rebours?.[0]}</b><small>{rebours?.[1]}</small></span>
            <span class="detail">
              <span class="heures">{horaire(a)}</span>
              <span class="but">{a.objectif || a.lieu || 'Lieu à préciser'}</span>
              <Pastilles {gens} />
            </span>
          </a>
          <a class="carte-bloc" href="/actions/action/{a.id}" aria-label="Les cinq pas"><Pas {a} /></a>
          <a class="carte-bloc" href="/actions/action/{a.id}/preparer">
            <span class="prets"><b>{prets(a)} prêt{prets(a) > 1 ? 's' : ''} sur {a.liste.length}</b><span class="petit">{aFaire(a).slice(0, 2).map((x) => x.texte).join(', ') || 'Tout est prêt'} ›</span></span>
            <span class="barres" aria-hidden="true">{#each a.liste as x, i (x.id)}<span class:plein={i < prets(a)}></span>{/each}</span>
          </a>
        {:else}
          <Carte vide />
          <div class="carte-bloc"><Pas /></div>
          {#if !toutes.length}
            <p class="discret centre">Une sortie, un campus, une soirée film : prie, prépare, invite, agis, suis.</p>
          {/if}
          <Verset verset={VERSETS.moisson} />
        {/if}

        {#if restent.length}
          <p class="rubrique section">À conclure</p>
          {#each restent.slice(0, 3) as x (x.id)}
            <LigneAction a={x} detail={!x.rapport ? (terminee(x) ? 'Rapport à écrire' : 'Date passée · rapport ou report') : 'Suivi à faire'} />
          {/each}
        {/if}
      </div>
    </div>
  </Coque>
</div>
<VoletAction ouvert={nouveau} onfermer={() => (nouveau = false)} />

<style>
  .contenu { position: relative; }
  .agenda { position: absolute; top: -68px; right: 44px; }
  :global(.actions.accueil header) { padding-right: 96px; }
  .plan { display: block; }
  .billet { position: relative; display: flex; margin: -76px 14px 0; z-index: 1; background: var(--encre); color: var(--papier); border-radius: 18px; text-decoration: none; min-height: 126px; }
  .billet::before, .billet::after { content: ''; position: absolute; left: 41%; width: 22px; height: 11px; margin-left: -11px; background: var(--papier); }
  .billet::before { top: 0; border-radius: 0 0 11px 11px; }
  .billet::after { bottom: 0; border-radius: 11px 11px 0 0; }
  .reste { width: 41%; flex: none; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; text-align: center; border-right: 1.5px dashed color-mix(in srgb, var(--papier) 40%, transparent); }
  .reste b { font-family: var(--serif); font-weight: 500; font-size: 50px; line-height: 1; white-space: nowrap; }
  .reste small { font-size: 13px; }
  .detail { flex: 1; min-width: 0; display: flex; flex-direction: column; justify-content: center; gap: 7px; padding: 14px 14px 14px 22px; }
  .heures { font-family: var(--serif); font-size: 24px; line-height: 1.1; }
  .but { font-size: 13px; overflow-wrap: anywhere; }
  .detail :global(.pastille) { width: 32px; height: 32px; background: var(--papier); color: var(--encre); border-color: var(--encre); }
  .detail :global(.pastille.moi) { background: var(--papier); color: var(--encre); font-weight: 700; }
  .prets { display: flex; justify-content: space-between; align-items: baseline; gap: 10px; }
  .prets b { flex: none; font-size: 16px; }
  .prets .petit { min-width: 0; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
  .barres { display: flex; gap: 5px; margin-top: 12px; }
  .barres span { flex: 1; height: 6px; border-radius: 3px; background: var(--trait); }
  .barres span.plein { background: var(--encre); }
  .centre { text-align: center; margin: 4px 16px; }
  .section { margin-top: 10px; }
</style>
