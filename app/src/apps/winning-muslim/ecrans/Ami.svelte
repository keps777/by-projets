<script lang="ts">
  // Un ami : le chemin parcouru, le prochain pas, la prière.
  import Coque from '../../commun/Coque.svelte';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import Chemin from '../composants/Chemin.svelte';
  import Verrou from '../composants/Verrou.svelte';
  import { onglets } from '../onglets.ts';
  import { BASE, ecran } from '../etat.svelte.ts';
  import { ami, prier } from '../depot.ts';
  import { heureCourte, moisEnLettres, quand } from '../logique.ts';

  let { id }: { id: string } = $props();
  const a = $derived(ami(id));
  const jour = $derived(aujourdhui());
  const prie = $derived(!!a?.prie.includes(jour));
  const faits = $derived(a ? [{ nom: 'Début', date: moisEnLettres(a.cree) }, ...a.faits.map((f) => ({ nom: ecran.texte(f.pas), date: moisEnLettres(f.jour) }))] : []);
  const modifier = () => { if (a) ecran.feuille = { type: 'ami', ami: a }; };
</script>

{#if a}
  <Coque titre={ecran.nom(a)} surtitre="Prénom seulement · privé" retour={`${BASE}/projets`} onglets={onglets('projets')}
    secondaire={{ label: 'Modifier', onclick: modifier }}
    action={{ label: 'Noter la rencontre', onclick: () => { ecran.feuille = { type: 'rencontre', amiId: a.id }; } }}>
    <Verrou />
    <Chemin {faits} courant={ecran.texte(a.pas) || 'Prochain pas ?'} detail="maintenant" />
    <div class="pile">
      <button type="button" class="carte ligne" onclick={modifier}>
        <span class="grand"><span class="rubrique">Prochain pas</span><br><span class="voix">{ecran.texte(a.pas) || 'À choisir'}</span></span>
        {#if a.jour}<b class="petit">{quand(a.jour, jour)} {heureCourte(a.heure)}</b>{/if}
      </button>
      <button type="button" class="carte ligne" aria-pressed={prie} onclick={() => prier(a.id, jour)}>
        <span class="grand"><span class="rubrique">Prier pour {ecran.nom(a)}</span><br><span class="voix">{prie ? 'Prié aujourd’hui ✓' : 'J’ai prié aujourd’hui'}</span></span>
        <b class="petit">{a.prie.length} j</b>
      </button>
    </div>
    <p class="centre petit securite">Sa sécurité d’abord : n’en parle pas sans son accord.</p>
  </Coque>
{:else}
  <Coque titre="Introuvable" retour={`${BASE}/projets`} onglets={onglets('projets')}>
    <p class="discret">Cet ami n’est plus à ta table.</p>
  </Coque>
{/if}

<style>
  .pile { margin-top: 14px; }
  .securite { margin: 14px 0 0; }
</style>
