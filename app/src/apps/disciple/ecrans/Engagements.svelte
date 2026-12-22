<script lang="ts">
  // Leurs pas : un anneau par personne, un segment par jour (spec §32). Je coche les jours moi-même.
  import Coque from '../../commun/Coque.svelte';
  import Volet from '../../../ui/Volet.svelte';
  import { dire } from '../../../ui/toast.svelte.ts';
  import Oter from '../composants/Oter.svelte';
  import type { Donnees, Engagement } from '../modele.ts';
  import { basculerJour, engagementDe, joursDe, tenus } from '../logique.ts';
  import { arc, point } from '../graphes.ts';
  import { court, long } from '../dates.ts';
  import { garderEngagement, oterEngagement } from '../depot.svelte.ts';
  import { onglets } from '../onglets.ts';

  let { donnees, auj }: { donnees: Donnees; auj: string } = $props();

  const lignes = $derived(donnees.disciples.flatMap((d) => {
    const e = engagementDe(donnees.engagements, d.id, auj);
    return e ? [{ d, e }] : [];
  }));
  const anneaux = $derived(lignes.slice(0, 4));
  const total = $derived(lignes.reduce((s, x) => s + tenus(x.e), 0));
  const aEncourager = $derived([...lignes].sort((a, b) => tenus(a.e) / a.e.duree - tenus(b.e) / b.e.duree)[0] ?? null);

  let ouvert = $state<string | null>(null);
  const courant = $derived(lignes.find((x) => x.e.id === ouvert) ?? null);

  function segments(e: Engagement) {
    const jours = joursDe(e), pas = 320 / jours.length;
    return jours.map((j, i) => ({ de: 20 + i * pas + 1.5, a: 20 + (i + 1) * pas - 1.5, tenu: e.tenus.includes(j) }));
  }
  async function encourager(prenom: string): Promise<void> {
    const texte = `${prenom}, je pense à toi et je prie pour toi. Continue !`;
    try {
      if (navigator.share) await navigator.share({ text: texte });
      else { await navigator.clipboard.writeText(texte); dire('Mot copié'); }
    } catch { /* partage annulé */ }
  }
  const action = $derived(aEncourager ? { label: `Encourager ${aEncourager.d.prenom}`, onclick: () => void encourager(aEncourager.d.prenom) } : null);
</script>

<Coque titre="Leurs pas" surtitre="Notés par toi" retour="/disciple" {action} onglets={onglets(null)}>
  <div class="fd">
    {#if !lignes.length}
      <p class="discret">Aucun pas en cours. Ouvre un disciple et choisis son prochain pas.</p>
      <a class="lien" href="/disciple/lignee">Ma lignée</a>
    {:else}
      <svg viewBox="0 0 392 392" role="img" aria-label={lignes.map((x) => `${x.d.prenom} ${tenus(x.e)} sur ${x.e.duree}`).join(', ')}>
        {#each anneaux as x, k (x.e.id)}
          {@const r = 170 - k * 34}
          {#each segments(x.e) as g, i (i)}
            <path d={arc(196, 196, r, g.de, g.a)} fill="none" stroke={g.tenu ? 'var(--encre)' : 'var(--trait)'} stroke-width="22" />
          {/each}
          {@const [tx, ty] = point(196, 196, r, 0)}
          <text class="t" x={tx} y={ty + 7} text-anchor="middle" font-size="21" fill="var(--encre)">{x.d.prenom.charAt(0).toUpperCase()}</text>
        {/each}
        <text class="t" x="196" y="214" text-anchor="middle" font-size={anneaux.length > 3 ? 42 : 60} fill="var(--encre)">{total}</text>
        <text x="196" y="238" text-anchor="middle" font-size="13" fill="var(--gris)">{total > 1 ? 'jours tenus' : 'jour tenu'}</text>
      </svg>
      <ul>
        {#each lignes as x (x.e.id)}
          <li>
            <button type="button" class="carte rang-carte" onclick={() => (ouvert = x.e.id)} aria-label={`Les jours de ${x.d.prenom}`}>
              <span class="pastille" aria-hidden="true">{x.d.prenom.charAt(0).toUpperCase()}</span>
              <span class="corps"><span class="nom">{x.d.prenom}</span><span class="sous">{x.e.action}</span></span>
              <span class="valeur">{tenus(x.e)} / {x.e.duree}</span>
            </button>
          </li>
        {/each}
      </ul>
    {/if}
  </div>

  <Volet ouvert={courant !== null} onfermer={() => (ouvert = null)} label="Les jours tenus">
    {#if courant}
      <div class="forme">
        <h2>{courant.d.prenom}</h2>
        <p class="discret">{courant.e.action} · depuis le {court(courant.e.debut, auj)}. Touche les jours tenus.</p>
        <div class="jours">
          {#each joursDe(courant.e) as j (j)}
            <button type="button" class="puce" aria-pressed={courant.e.tenus.includes(j)} disabled={j > auj} aria-label={long(j)} onclick={() => garderEngagement(basculerJour(courant!.e, j))}>{Number(j.slice(8))}</button>
          {/each}
        </div>
        <a class="lien" href={`/disciple/pas/${courant.d.id}`}>Choisir un nouveau pas</a>
        <Oter label="Supprimer ce pas" onoter={() => { oterEngagement(courant!.e.id); ouvert = null; }} />
      </div>
    {/if}
  </Volet>
</Coque>

<style>
  .jours { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 6px; }
  .jours .puce { min-height: 44px; padding: 0; border-radius: 22px; }
  .jours .puce:disabled { opacity: 0.35; }
  p { margin: 0; }
</style>
