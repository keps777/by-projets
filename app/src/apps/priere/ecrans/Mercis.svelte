<script lang="ts">
  // Le Cahier, vue « Mercis » : le dernier jour écrit, la dernière réponse de Dieu, les prières de la Bible.
  import Coque from '../../commun/Coque.svelte';
  import OngletsCahier from '../composants/OngletsCahier.svelte';
  import FeuilleLigne from '../composants/FeuilleLigne.svelte';
  import DeuxCahiers from '../composants/DeuxCahiers.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { psaumes, sujets } from '../magasin.svelte.ts';
  import { exauces, joursJusqua, pluriel } from '../logique.ts';
  import { heure, jourEnLettres } from '../etat.svelte.ts';
  import { onglets } from '../onglets.ts';
  import type { Ligne } from '../modele.ts';

  const dernier = $derived(psaumes()[0]);
  const reponse = $derived(exauces(sujets())[0]);
  let aCorriger = $state<Ligne | null>(null);
</script>

<Coque titre="Tes mercis." surtitre="Cahier" action={{ label: 'Écrire une grâce', onclick: () => routeur.aller('/priere/grace') }} onglets={onglets('cahier')}>
  <OngletsCahier actif="cahier" />
  <DeuxCahiers />
  <div class="pile">
    <span class="feuillet un" aria-hidden="true"></span><span class="feuillet deux" aria-hidden="true"></span>
    <section class="carte">
      {#if dernier}
        <a class="tete" href="/priere/journee/{dernier.jour}"><h2 class="sf">{jourEnLettres(dernier.jour)}</h2><span class="petit">{pluriel(dernier.lignes.length, 'grâce')} ›</span></a>
        <ul>
          {#each dernier.lignes as l (l.cle)}
            <li><button type="button" onclick={() => (aCorriger = l)}><time>{l.heure !== undefined ? heure(l.heure) : ''}</time><span class="sf">{l.texte}</span></button></li>
          {/each}
        </ul>
      {:else}
        <p class="vide sf">Rien d’écrit encore. Un merci suffit pour commencer.</p>
      {/if}
    </section>
  </div>

  {#if reponse}
    <a class="carte rangee bloc" href="/priere/exauce/{reponse.id}">
      <span class="rond-plein" aria-hidden="true">✓</span>
      <span class="corps"><span class="petit">Dieu a répondu · après {pluriel(joursJusqua(reponse.cree, reponse.exauce!), 'jour')}</span><span class="sf texte">{reponse.texte}</span></span>
    </a>
  {/if}
  <a class="carte rangee bloc" href="/priere/eux/anne">
    <span class="corps"><strong>Prier avec eux</strong><span class="petit">Anne, David, Marie, Jonas…</span></span><span aria-hidden="true">›</span>
  </a>
  <FeuilleLigne jour={dernier?.jour ?? ''} ligne={aCorriger} fermer={() => (aCorriger = null)} />
</Coque>

<style>
  .pile { position: relative; padding-top: 20px; flex: none; }
  .feuillet { position: absolute; top: 0; left: 30px; right: 30px; height: 40px; border: 1px solid var(--trait); border-radius: 16px; }
  .deux { top: 10px; left: 15px; right: 15px; background: var(--papier); }
  section { position: relative; padding: 14px 20px 6px; }
  .tete { display: flex; justify-content: space-between; align-items: baseline; gap: 10px; padding-bottom: 10px; color: var(--encre); text-decoration: none; }
  h2 { margin: 0; font-size: 24px; font-weight: 500; }
  ul { list-style: none; margin: 0; padding: 0; }
  li { border-top: 1px solid var(--trait); }
  li button { display: flex; gap: 14px; width: 100%; min-height: 52px; align-items: baseline; padding: 12px 0; background: none; border: 0; text-align: left; color: var(--encre); }
  time { flex: none; width: 38px; font-size: 12px; color: var(--gris); }
  li .sf { font-size: 21px; line-height: 1.3; overflow-wrap: anywhere; }
  .vide { margin: 0; padding: 20px 0 24px; font-size: 22px; color: var(--gris); }
  .bloc { margin-top: 10px; }
  .corps { flex: 1; min-width: 0; display: flex; flex-direction: column; }
  .texte { font-size: 20px; overflow-wrap: anywhere; }
  .rond-plein { width: 46px; height: 46px; flex: none; border-radius: 23px; background: var(--encre); color: var(--papier); display: flex; align-items: center; justify-content: center; font-size: 20px; }
</style>
