<script lang="ts">
  // Mes thèmes de prière et leurs bulletins (spec §22) : en ajouter, en retirer, y ranger des listes.
  import Coque from '../../commun/Coque.svelte';
  import CartesBulletins from '../composants/CartesBulletins.svelte';
  import DeuxCahiers from '../composants/DeuxCahiers.svelte';
  import FeuilleBulletin from '../composants/FeuilleBulletin.svelte';
  import FeuilleTheme from '../composants/FeuilleTheme.svelte';
  import SupprimerTheme from '../composants/SupprimerTheme.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { bulletins, choixThemes, ecrireThemes, themes } from '../magasin.svelte.ts';
  import { lancerChrono } from '../chrono.svelte.ts';
  import { remettre, themeDe } from '../themes.ts';
  import { NOMS_MOMENTS } from '../modele.ts';
  import { onglets } from '../onglets.ts';

  let feuille = $state<string | null>(null), range = $state<string | null>(null), nouveau = $state(false);
  const libres = $derived(bulletins().filter((b) => !themeDe(b, themes())));
  const ajouterDans = (cle: string | null) => { range = cle; feuille = 'nouveau'; };
</script>

<Coque titre="Mes thèmes." surtitre="Et leurs bulletins" onglets={onglets('bulletins')}
  action={{ label: 'Nouveau thème', onclick: () => (nouveau = true) }} secondaire={{ label: 'Nouveau bulletin', onclick: () => ajouterDans(null) }}>
  {#each themes() as t (t.cle)}
    {@const ses = bulletins().filter((b) => themeDe(b, themes()) === t.cle)}
    <section class="theme" aria-label={t.nom}>
      <div class="tete">
        <h2 class="sf">{t.nom}</h2>
        <button type="button" class="puce" aria-label="Prier {t.nom}" onclick={() => lancerChrono(t.cle)}>Prier</button>
      </div>
      {#if ses.length}<CartesBulletins liste={ses} />{/if}
      {#if t.cle === 'merci'}<DeuxCahiers />{/if}
      <div class="gestes">
        <button type="button" class="lien fort" aria-label="Ajouter un bulletin dans {t.nom}" onclick={() => ajouterDans(t.cle)}>+ Bulletin</button>
        <SupprimerTheme cle={t.cle} nom={t.nom} court />
      </div>
    </section>
  {:else}
    <p class="sf centre phrase">Aucun thème.</p>
  {/each}

  {#if libres.length}
    <section class="theme" aria-label="Sans thème">
      <div class="tete"><h2 class="sf">Sans thème</h2></div>
      <CartesBulletins liste={libres} />
    </section>
  {/if}

  {#if choixThemes().retires.length}
    <div class="remettre">
      <span class="rubrique">Remettre</span>
      <div class="puces">
        {#each choixThemes().retires as m (m)}<button type="button" class="puce" onclick={() => ecrireThemes(remettre(choixThemes(), m))}>+ {NOMS_MOMENTS[m]}</button>{/each}
      </div>
    </div>
  {/if}
  <p class="discret centre regle">Chaque jour les coches repartent de zéro ; les jours passés sont gardés.</p>

  <FeuilleTheme ouvert={nouveau} fermer={() => (nouveau = false)} />
  <FeuilleBulletin id={feuille} theme={range} fermer={() => (feuille = null)} fait={(id) => routeur.aller(`/priere/bulletin/${id}`)} />
</Coque>

<style>
  .theme { flex: none; padding: 10px 0 2px; border-bottom: 1px solid var(--trait); }
  .tete { display: flex; justify-content: space-between; align-items: center; gap: 12px; margin-bottom: 6px; }
  h2 { margin: 0; min-width: 0; font-size: 25px; font-weight: 500; overflow-wrap: anywhere; }
  .tete .puce { flex: none; min-height: 36px; }
  .gestes { display: flex; justify-content: space-between; align-items: center; }
  .gestes .fort { min-height: 44px; font-size: 14px; font-weight: 600; color: var(--encre); text-decoration: none; }
  .remettre { flex: none; margin-top: 16px; }
  .remettre .rubrique { display: block; margin-bottom: 8px; }
  .regle { margin-top: 16px; }
  .phrase { font-size: 24px; margin: 28px 0 4px; }
</style>
