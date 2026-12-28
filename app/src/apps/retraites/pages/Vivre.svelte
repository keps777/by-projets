<script lang="ts">
  // En retraite : le bloc en cours, son chrono, ce qu'on reçoit (spec §39.3).
  import { onDestroy } from 'svelte';
  import Coque from '../../commun/Coque.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { horloge } from '../../../data/temps.svelte.ts';
  import Deroule from '../composants/Deroule.svelte';
  import Liste from '../composants/Liste.svelte';
  import Supprimer from '../composants/Supprimer.svelte';
  import { blocDe, indexDe, reste } from '../cours.ts';
  import { allerAuBloc, annulerDepart, modifier, noterRecu, pauser, prolonger, reprendre, retraite, terminer } from '../depot.ts';
  import { chronoTexte, dureeTexte, etatDe } from '../logique.ts';
  import { GENRES } from '../modele.ts';

  let { id }: { id: string } = $props();
  const r = $derived(retraite(id));
  const c = $derived(r && etatDe(r) === 'cours' ? r.cours : null);
  const bloc = $derived(c && r ? blocDe(c, r.blocs) : null);
  const i = $derived(c && r ? indexDe(c, r.blocs) : 0);
  const suivant = $derived(r?.blocs[i + 1] ?? null);
  const secondes = $derived(c && r ? reste(c, r.blocs, horloge.maintenant) : 0);
  const enPause = $derived(c?.depuis === null);

  // Pas (ou plus) de retraite en cours à cette adresse : sa fiche si elle reste à vivre, sinon l'accueil
  // (« retour » depuis la fiche d'une retraite clôturée ne doit pas y ramener).
  $effect(() => { if (!c) routeur.aller(r && etatDe(r) === 'prevue' ? `/retraites/fiche/${id}` : '/retraites', true); });

  let texte = $state('');
  function garder() { noterRecu(id, texte); texte = ''; }
  // Rien de tapé ne se perd quand on quitte l'écran.
  onDestroy(garder);

  function choisir(blocId: string) {
    garder();
    allerAuBloc(id, blocId);
    document.querySelector('.defile')?.scrollTo({ top: 0 });
  }
  function finir() {
    garder();
    terminer(id);
    routeur.aller(`/retraites/conclure/${id}`);
  }
  const nom = (b: { titre: string; genre: keyof typeof GENRES }) => b.titre || GENRES[b.genre].nom;
  const action = $derived(suivant
    ? { label: `Passer à : ${nom(suivant)}`, onclick: () => choisir(suivant.id) }
    : { label: 'Terminer la retraite', onclick: finir });
</script>

{#if r && c && bloc}
  <Coque titre={GENRES[bloc.genre].verbe} surtitre="En retraite · bloc {i + 1} sur {r.blocs.length}" retour="/retraites" {action}>
    <p class="quoi">{nom(bloc)}</p>
    <p class="discret">{GENRES[bloc.genre].aide}</p>

    <div class="chrono" role="timer" aria-label={secondes >= 0 ? 'Temps restant' : 'Temps dépassé'}>
      <span class="grand" class:depasse={secondes < 0}>{secondes >= 0 ? chronoTexte(secondes) : `+ ${chronoTexte(-secondes)}`}</span>
      <span class="discret">{enPause ? 'en pause' : secondes >= 0 ? `sur ${dureeTexte(bloc.minutes)}` : 'le temps est passé : continue quand tu es prêt'}</span>
    </div>
    <div class="commandes">
      <button type="button" class="puce" onclick={() => (enPause ? reprendre(id) : pauser(id))}>{enPause ? 'Reprendre' : 'Pause'}</button>
      <button type="button" class="puce" onclick={() => prolonger(id, 10)}>+ 10 min</button>
    </div>

    {#if bloc.genre === 'priere' && r.sujets.length}
      <h2 class="rubrique r-etiq">Mes sujets</h2>
      <ul class="filets">{#each r.sujets as s (s.id)}<li>{s.texte}</li>{/each}</ul>
    {:else if bloc.genre === 'bible'}
      <div class="r-liens"><a class="lien" href="/ma-bible">Ouvrir la Bible</a></div>
      <p class="discret">Pour revenir : glisse depuis le bord gauche. Le chrono continue.</p>
    {/if}

    <h2 class="rubrique r-etiq">Ce que je reçois</h2>
    <textarea class="champ" rows="3" aria-label="Ce que je reçois" placeholder="Une parole, une pensée, un nom…" bind:value={texte}></textarea>
    <div class="r-liens"><button type="button" class="lien" disabled={!texte.trim()} onclick={garder}>Garder</button></div>
    <Liste items={[...r.recus].reverse()} onchange={(l) => modifier(id, { recus: [...l].reverse() })} nom="Note" />

    <h2 class="rubrique r-etiq">Programme</h2>
    <Deroule heure={r.heure} blocs={r.blocs} actuel={bloc.id} onchoisir={choisir} />

    <div class="r-bas">
      {#if suivant}<button type="button" class="lien" onclick={finir}>Terminer la retraite maintenant</button>{/if}
      <Supprimer texte="J’ai commencé par erreur" confirmer="Toucher encore : effacer ce départ" onconfirme={() => annulerDepart(id)} />
    </div>
  </Coque>
{/if}

<style>
  .quoi { font-family: var(--serif); font-size: 26px; line-height: 1.2; margin: -8px 0 6px; overflow-wrap: anywhere; }
  .chrono { display: flex; flex-direction: column; align-items: center; text-align: center; padding: 30px 0 18px; }
  .grand { font-family: var(--serif); font-size: 84px; line-height: 1.05; font-variant-numeric: tabular-nums; letter-spacing: -0.02em; }
  .grand.depasse { font-size: 68px; }
  .commandes { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
  .commandes .puce { min-height: 52px; border-radius: 16px; font-size: 16px; font-weight: 600; }
  ul { list-style: none; margin: 0; padding: 0; }
  li { padding: 12px 0; font-size: 17px; overflow-wrap: anywhere; }
  .lien:disabled { opacity: 0.35; }
  .r-bas .lien { min-height: 44px; }
</style>
