<script lang="ts">
  // Membres et invités : l'étape, le prochain pas, les absents à rappeler (spec §43).
  import Coque from '../../commun/Coque.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import Envoi from '../composants/Envoi.svelte';
  import VoletPersonne from '../composants/VoletPersonne.svelte';
  import { modifierPersonne, personnes, reglage, rencontres } from '../depot.ts';
  import { aRappeler, invites, membres, prochaine } from '../logique.ts';
  import { ETAPES, type Personne } from '../modele.ts';
  import { messageRappel } from '../textes.ts';
  import { onglets } from '../onglets.ts';

  const gens = $derived(personnes());
  const toutes = $derived(rencontres());
  const absents = $derived(aRappeler(gens, toutes));
  const groupes = $derived([{ nom: 'La maison', liste: membres(gens) }, { nom: 'Invités et nouveaux', liste: invites(gens) }].filter((g) => g.liste.length));

  let ajout = $state(false);
  let ecrire = $state<Personne | null>(null);
  // La personne ouverte vit dans l’adresse (?p=…) : l’accueil peut y mener directement.
  const ouverte = $derived(gens.find((p) => p.id === routeur.params.get('p')) ?? null);
  const fermer = () => { ajout = false; routeur.definir('p', null); };
  const message = $derived(ecrire ? messageRappel(ecrire.prenom, prochaine(reglage(), toutes, aujourdhui())) : '');
  const initiale = (p: Personne) => p.prenom.charAt(0).toUpperCase();
</script>

<Coque titre="Prendre soin." surtitre="{gens.length} {gens.length > 1 ? 'personnes' : 'personne'}" relief action={{ label: 'Ajouter quelqu’un', onclick: () => (ajout = true) }} onglets={onglets('personnes')}>
  {#if !gens.length}
    <p class="ecriture">« Veillons les uns sur les autres, pour nous exciter à la charité et aux bonnes œuvres. »</p>
    <p class="discret">Hébreux 10:24</p>
    <p class="discret explication">Ajoute ceux qui viennent et ceux que tu veux inviter : un prénom, une étape, un prochain pas.</p>
  {/if}

  {#if absents.length}
    <section aria-label="À rappeler">
      <h2 class="rubrique a-etiq premier">À rappeler</h2>
      {#each absents as a (a.personne.id)}
        <div class="epaisse ligne-carte">
          <button type="button" class="qui" onclick={() => routeur.definir('p', a.personne.id)}>
            <span class="pastille rouge" aria-hidden="true">{initiale(a.personne)}</span>
            <span class="corps"><strong>{a.personne.prenom}</strong><small>{a.fois > 1 ? `Pas là ${a.fois} fois de suite` : 'Pas là la dernière fois'}</small></span>
          </button>
          <button type="button" class="puce" aria-label="Écrire à {a.personne.prenom}" onclick={() => (ecrire = a.personne)}>Écrire</button>
        </div>
      {/each}
    </section>
  {/if}

  {#each groupes as g (g.nom)}
    <section aria-label={g.nom}>
      <h2 class="rubrique a-etiq">{g.nom} · {g.liste.length}</h2>
      <ul class="a-liste filets">
        {#each g.liste as p (p.id)}
          <li>
            <button type="button" class="a-rang" onclick={() => routeur.definir('p', p.id)}>
              <span class="pastille" aria-hidden="true">{initiale(p)}</span>
              <span class="corps"><b>{p.prenom}</b><small>{p.pas || 'Aucun prochain pas'}</small></span>
              <span class="a-fin">{ETAPES[p.etape]}</span>
            </button>
          </li>
        {/each}
      </ul>
    </section>
  {/each}

  <!-- Les feuilles restent dans .signet pour en garder le thème. -->
  {#if ajout || ouverte}
    {#key ouverte?.id}
      <VoletPersonne personne={ouverte} rencontres={toutes} rappel={absents.some((a) => a.personne.id === ouverte?.id)} onrappeler={(p) => { fermer(); ecrire = p; }} onfermer={fermer} />
    {/key}
  {/if}
  {#if ecrire}
    <Envoi titre="Écrire à {ecrire.prenom}" {message} onfermer={() => (ecrire = null)}>
      <button type="button" class="contour" onclick={() => { modifierPersonne(ecrire!.id, { rappele: aujourdhui() }); ecrire = null; }}>C’est envoyé : retirer des absents</button>
    </Envoi>
  {/if}
</Coque>

<style>
  .premier { margin-top: 0; }
  .explication { margin-top: 24px; line-height: 1.55; }
  .qui { flex: 1; min-width: 0; display: flex; align-items: center; gap: 14px; background: none; border: 0; padding: 0; text-align: left; color: var(--encre); font: inherit; }
  .qui .corps { min-width: 0; overflow-wrap: anywhere; }
  .puce { flex: none; min-height: 44px; border-radius: 22px; }
  .a-rang .pastille { width: 40px; height: 40px; font-size: 18px; }
</style>
