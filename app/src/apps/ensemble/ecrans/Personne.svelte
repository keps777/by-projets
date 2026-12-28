<script lang="ts">
  // Une personne : nos rendez-vous, ce qu'on porte pour elle, ma promesse.
  import { nouvelId } from '@core/ids.ts';
  import Coque from '../../commun/Coque.svelte';
  import AnneauPersonne from '../composants/AnneauPersonne.svelte';
  import FeuillePersonne from '../composants/FeuillePersonne.svelte';
  import FeuilleSujet from '../composants/FeuilleSujet.svelte';
  import FeuillePreparer from '../composants/FeuillePreparer.svelte';
  import Partage from '../composants/Partage.svelte';
  import Croix from '../composants/Croix.svelte';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { routeur } from '../../../routeur.svelte.ts';
  import { ecrirePersonne, personnes, seances, sujets } from '../magasin.svelte.ts';
  import { ui } from '../direct.svelte.ts';
  import { anneau, initiale, phraseAnneau, repere } from '../logique.ts';
  import { invitation } from '../messages.ts';
  import { onglets } from '../onglets.ts';

  let { id }: { id: string } = $props();
  const jour = $derived(aujourdhui());
  const p = $derived(personnes().find((x) => x.id === id));
  const a = $derived(p ? anneau(p, seances(), jour) : null);
  const siens = $derived(sujets().filter((s) => !s.exauce && s.pour.includes(id)));
  let feuille = $state<string | null>(null), sujet = $state<string | null>(null), message = $state<string | null>(null), promesse = $state('');
  // Une promesse tenue reste visible le jour même.
  const promesses = $derived((p?.promesses ?? []).filter((x) => !x.fait || x.fait === jour));

  function promettre(e: Event) {
    e.preventDefault();
    if (!p || !promesse.trim()) return;
    ecrirePersonne({ ...p, promesses: [...p.promesses, { id: nouvelId(), texte: promesse.trim() }] });
    promesse = '';
  }
  const tenir = (pid: string) => p && ecrirePersonne({ ...p, promesses: p.promesses.map((x) => (x.id === pid ? { ...x, fait: x.fait ? undefined : jour } : x)) });
  const oublier = (pid: string) => p && ecrirePersonne({ ...p, promesses: p.promesses.filter((x) => x.id !== pid) });
  const action = $derived(!p ? null : ui.direct ? { label: 'Revenir à la prière', onclick: () => routeur.aller('/ensemble/direct') }
    : { label: `Prier avec ${p.nom}`, onclick: () => { ui.preparer = { avec: [p.id] }; } });
</script>

<Coque titre={p?.nom ?? 'Personne'} surtitre={a ? phraseAnneau(a) : ''} retour="/ensemble" {action} onglets={onglets('aujourdhui')}>
  {#if p && a}
    <AnneauPersonne anneau={a} lettre={initiale(p.nom)} label={phraseAnneau(a)} />
    <div class="pile haut">
      {#each siens as s (s.id)}
        <button type="button" class="carte rangee" onclick={() => (sujet = s.id)}>
          <span class="corps"><strong>{s.texte}</strong>{#if s.detail}<span class="petit">{s.detail}</span>{/if}</span>
          <span class="droite">{repere(s, jour)}</span>
        </button>
      {/each}
      <button type="button" class="lien ajouter" onclick={() => (sujet = 'nouveau')}>+ Un sujet pour {p.nom}</button>
      <section class="carte" aria-label="Ta promesse">
        <h2 class="rubrique">Ta promesse</h2>
        {#each promesses as x (x.id)}
          <div class="rangee">
            <button type="button" class="chose" aria-pressed={!!x.fait} onclick={() => tenir(x.id)}><i aria-hidden="true">{x.fait ? '✓' : ''}</i><span>{x.texte}</span></button>
            <Croix label="Retirer {x.texte}" faire={() => oublier(x.id)} />
          </div>
        {/each}
        <form class="ajout" onsubmit={promettre}><input class="champ" aria-label="Une promesse" placeholder="L’appeler lundi…" maxlength="80" bind:value={promesse} /><button type="submit" aria-label="Ajouter la promesse">+</button></form>
      </section>
    </div>
    <div class="liens">
      <button type="button" class="lien" onclick={() => (message = invitation(p.nom))}>Inviter à prier</button>
      <button type="button" class="lien gris" onclick={() => (feuille = p.id)}>Modifier</button>
    </div>
  {:else}
    <p class="discret">Cette personne n’est plus là.</p>
    <a class="lien" href="/ensemble">Retour à aujourd’hui</a>
  {/if}
  <FeuillePersonne id={feuille} fermer={() => (feuille = null)} retiree={() => routeur.aller('/ensemble', true)} />
  <FeuilleSujet id={sujet} pour={id} fermer={() => (sujet = null)} />
  <Partage texte={message} tel={p?.tel} fermer={() => (message = null)} />
  <FeuillePreparer />
</Coque>

<style>
  .haut { margin-top: 20px; }
  h2 { margin: 0 0 4px; font-family: var(--sans); font-size: 11px; font-weight: 600; letter-spacing: 0.09em; }
  .ajouter { align-self: center; min-height: 36px; font-size: 14px; }
  .chose { flex: 1; min-width: 0; min-height: 48px; display: flex; align-items: center; gap: 12px; padding: 4px 0; background: none; border: 0; text-align: left; color: var(--encre); font-size: 15px; overflow-wrap: anywhere; }
  .chose i { width: 24px; height: 24px; flex: none; border-radius: 12px; border: 1.5px solid var(--encre); display: flex; align-items: center; justify-content: center; font-style: normal; font-size: 13px; }
  .chose[aria-pressed='true'] i { background: var(--encre); color: var(--papier); }
  .chose[aria-pressed='true'] span { color: var(--gris); }
  .ajout { margin-top: 8px; }
  .liens { margin-top: 8px; justify-content: center; column-gap: 28px; }
</style>
