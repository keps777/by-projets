<script lang="ts">
  // « Je suis avec quelqu'un » : retrouver sa question en un geste.
  import Coque from '../../commun/Coque.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { dire } from '../../../ui/toast.svelte.ts';
  import Icone from '../composants/Icone.svelte';
  import { BASE } from '../etat.svelte.ts';
  import { QUESTIONS } from '../contenu/questions.ts';
  import { LIEN_LUC } from '../contenu/evangile.ts';
  import { chercher } from '../recherche.ts';
  import { point, secteur } from '../geo.ts';

  let mot = $state('');
  const trouvees = $derived(chercher(mot, QUESTIONS));
  const ouvrir = (id: string) => routeur.aller(`${BASE}/question/${id}`);
  const pc = (v: number) => `${(v / 392) * 100}%`;

  async function offrir(): Promise<void> {
    const texte = `L’Évangile selon Luc, à lire quand tu veux : ${LIEN_LUC}`;
    try {
      if (navigator.share) await navigator.share({ text: texte });
      else { await navigator.clipboard.writeText(texte); dire('Lien copié.'); }
    } catch (e) {
      if ((e as Error).name !== 'AbortError') dire('Le partage n’a pas marché.');
    }
  }
</script>

<Coque titre="Quelle est sa question ?" retour={BASE} action={{ label: 'L’Évangile en 3 minutes', onclick: () => routeur.aller(`${BASE}/evangile`) }}>
  <div class="dessin roue">
    <svg viewBox="0 0 392 392" aria-hidden="true">
      {#each QUESTIONS as q, i (q.id)}
        <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
        <path d={secteur(196, 196, 76, 194, i * 60 - 28.5, i * 60 + 28.5)} fill="var(--carte-papier)" stroke="var(--trait)" stroke-width="1.2" onclick={() => ouvrir(q.id)} />
      {/each}
      <circle cx="196" cy="196" r="66" fill="var(--encre)" />
      <circle cx="196" cy="228" r="4.5" fill="var(--rouge)" />
    </svg>
    {#each QUESTIONS as q, i (q.id)}
      {@const p = point(196, 196, 133, i * 60)}
      <button type="button" class="pose part" style:left={pc(p[0])} style:top={pc(p[1])} onclick={() => ouvrir(q.id)} aria-label={q.titre}>
        <Icone nom={q.icone} taille={28} /><span>{q.roue[0]}<br>{q.roue[1]}</span>
      </button>
    {/each}
    <p class="ecoute">Écoute<br>d’abord.</p>
  </div>

  <label class="cherche"><Icone nom="loupe" taille={20} /><input type="search" bind:value={mot} placeholder="Un autre mot…" aria-label="Chercher une question" autocomplete="off" /></label>

  {#if mot.trim()}
    <div class="filets">
      {#each trouvees as q (q.id)}
        <a class="rang" href={`${BASE}/question/${q.id}`}>{q.titre}<span aria-hidden="true">›</span></a>
      {:else}
        <p class="discret">Rien sous ce mot. Dis-lui : « Bonne question, je vais chercher et je reviens. »</p>
      {/each}
    </div>
  {:else}
    <div class="duo">
      <a class="carte" href={`${BASE}/montrer`}><Icone nom="oeil" taille={26} /><br><b>Lui montrer</b><br><span class="petit">un verset, en grand</span></a>
      <button type="button" class="carte" onclick={offrir}><Icone nom="bible" taille={26} /><br><b>Lui offrir</b><br><span class="petit">l’Évangile de Luc</span></button>
    </div>
  {/if}
  <p class="centre petit prudence">En public ? Propose de parler à part.</p>
</Coque>

<style>
  .roue { margin-top: 6px; }
  .roue path { cursor: pointer; }
  .part { width: 27%; display: flex; flex-direction: column; align-items: center; gap: 4px; font-family: var(--serif); font-size: 18px; line-height: 1.1; }
  .ecoute { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -55%); margin: 0; text-align: center; font-family: var(--serif); font-size: 22px; line-height: 1.1; color: var(--papier); pointer-events: none; }
  .cherche { display: flex; align-items: center; gap: 12px; margin: 22px 0 12px; height: 54px; padding: 0 18px; background: var(--carte-papier); border: 1px solid var(--trait); border-radius: 16px; color: var(--gris); }
  .cherche input { flex: 1; min-width: 0; background: none; border: 0; font: inherit; font-size: 16px; color: var(--encre); outline: none; }
  .cherche:focus-within { border-color: var(--encre); }
  a.rang { color: var(--encre); text-decoration: none; }
  .duo .carte { line-height: 1.5; }
  .prudence { margin: 18px 0 0; }
</style>
