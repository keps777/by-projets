<script lang="ts">
  // La prochaine rencontre : quand, le programme, qui fait quoi, l'invitation, ceux qu'il faut rappeler (spec §43).
  import Coque from '../../commun/Coque.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import Envoi from '../composants/Envoi.svelte';
  import Programme from '../composants/Programme.svelte';
  import Supprimer from '../composants/Supprimer.svelte';
  import VoletQuand from '../composants/VoletQuand.svelte';
  import { modifierRencontre, personnes, preparer, reglage, rencontres, sauter, sujets } from '../depot.ts';
  import { aRappeler, prochaine } from '../logique.ts';
  import { delai, heureMots, jourTitre, messageInvitation, messageProgramme } from '../textes.ts';
  import { onglets } from '../onglets.ts';

  const jour = $derived(aujourdhui());
  const g = $derived(reglage());
  const toutes = $derived(rencontres());
  const gens = $derived(personnes());
  const r = $derived(prochaine(g, toutes, jour));
  const absents = $derived(aRappeler(gens, toutes));
  const ouverts = $derived(sujets().filter((s) => !s.exauce));
  const prenoms = $derived(gens.filter((p) => p.etape !== 'invite').map((p) => p.prenom));
  const commencee = $derived(!!r && (r.presents.length > 0 || !!r.fait));

  let quand = $state(false);
  let envoi = $state<{ titre: string; message: string } | null>(null);

  function vivre() { if (r) routeur.aller(`/assemblee/vivre/${preparer(r)}`); }
  function inviter() { if (r) envoi = { titre: 'Invitation', message: messageInvitation(r, g?.nom ?? '') }; }

  const action = $derived.by(() => {
    if (!r) return { label: 'Fixer la première rencontre', onclick: () => (quand = true) };
    if (commencee) return { label: 'Reprendre la rencontre', onclick: vivre };
    if (r.jour <= jour) return { label: 'Vivre la rencontre', onclick: vivre };
    return { label: 'Inviter', onclick: inviter };
  });
  const secondaire = $derived(r && r.jour === jour && !commencee ? { label: 'Inviter', onclick: inviter } : null);
</script>

<Coque titre={r ? 'Se réunir.' : 'Ouvrir sa maison.'} surtitre={g?.nom || 'Assemblée de maison'} relief {action} {secondaire} onglets={onglets('prochaine')}>
  {#if r}
    <button type="button" class="epaisse inverse quand" onclick={() => (quand = true)}>
      <span class="rubrique">{r.jour < jour ? 'À noter' : 'Prochaine rencontre'} · {delai(r.jour, jour)}</span>
      <span class="date">{jourTitre(r.jour)}</span>
      <span class="ou">{[heureMots(r.heure), r.lieu].filter(Boolean).join(' · ') || 'Ajouter l’heure et le lieu'}</span>
    </button>

    <h2 class="rubrique a-etiq">Programme</h2>
    <Programme programme={r.programme} {prenoms} onchange={(programme) => modifierRencontre(preparer(r), { programme })}
      onpartager={() => (envoi = { titre: 'Qui fait quoi', message: messageProgramme(r) })} />
  {:else}
    <p class="ecriture">« Ils étaient chaque jour tous ensemble assidus au temple, ils rompaient le pain dans les maisons… »</p>
    <p class="discret">Actes 2:46</p>
    <p class="discret explication">Choisis un jour, une heure et un lieu. Le programme est déjà là : accueil, louange, Parole, partage, prière, repas. Change ce que tu veux.</p>
  {/if}

  {#if absents.length}
    <h2 class="rubrique a-etiq">À rappeler</h2>
    <ul class="a-liste">
      {#each absents.slice(0, 4) as a (a.personne.id)}
        <li>
          <a class="epaisse ligne-carte" href="/assemblee/personnes?p={a.personne.id}">
            <span class="pastille rouge" aria-hidden="true">{a.personne.prenom.charAt(0).toUpperCase()}</span>
            <span class="corps"><strong>{a.personne.prenom}</strong><small>{a.fois > 1 ? `Pas là ${a.fois} fois de suite` : 'Pas là la dernière fois'}</small></span>
            <span aria-hidden="true">›</span>
          </a>
        </li>
      {/each}
    </ul>
    {#if absents.length > 4}<div class="a-liens"><a class="lien" href="/assemblee/personnes">Voir les {absents.length} absents</a></div>{/if}
  {/if}

  {#if ouverts.length}
    <h2 class="rubrique a-etiq">À porter dans la prière</h2>
    <ul class="a-liste filets sujets">{#each ouverts.slice(-3).reverse() as s (s.id)}<li>{s.texte}</li>{/each}</ul>
  {/if}

  {#if r}
    <div class="a-bas">
      {#if r.jour > jour && !commencee}<button type="button" class="lien" onclick={vivre}>La rencontre commence maintenant</button>{/if}
      {#if !commencee}<Supprimer texte="Pas cette fois" confirmer="Toucher encore : pas de rencontre ce jour-là" onconfirme={() => sauter(r)} />{/if}
    </div>
  {/if}

  <!-- Les feuilles restent dans .signet pour en garder le thème. -->
  {#if quand}<VoletQuand reglage={g} prochaine={r} onfermer={() => (quand = false)} />{/if}
  {#if envoi}<Envoi titre={envoi.titre} message={envoi.message} onfermer={() => (envoi = null)} />{/if}
</Coque>

<style>
  .quand { padding: 18px 20px; }
  .quand span { display: block; }
  .date { margin: 8px 0 4px; font-family: var(--serif); font-size: 34px; line-height: 1.1; }
  .ou { font-size: 17px; overflow-wrap: anywhere; }
  .explication { margin-top: 24px; line-height: 1.55; }
  .sujets li { padding: 12px 0; font-size: 16px; overflow-wrap: anywhere; }
  .a-bas .lien { min-height: 44px; }
</style>
