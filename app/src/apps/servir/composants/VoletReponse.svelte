<script module lang="ts">
  /** Les brouillons restent tant que l'application est ouverte. */
  const brouillons = new Map<string, string>();
</script>

<script lang="ts">
  import Volet from '../../../ui/Volet.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { dire } from '../../../ui/toast.svelte.ts';
  import { repondu } from '../depot.ts';
  import { ajouter, citation, lienWhatsApp } from '../logique.ts';
  import { REPONDRE, VERSETS, type Personne, type Verset } from '../modele.ts';
  import { copier, partager, peutPartager } from '../partage.ts';

  let { ouvert, p, avec = null, onfermer }: { ouvert: boolean; p: Personne | null; avec?: Verset | null; onfermer: () => void } = $props();

  let texte = $state(''), versets = $state(false);
  let etait = false;
  $effect.pre(() => {
    if (ouvert && !etait && p) {
      const brouillon = brouillons.get(p.id) ?? '';
      texte = avec ? ajouter(brouillon, citation(avec)) : brouillon;
      brouillons.set(p.id, texte);
      versets = false;
    }
    etait = ouvert;
  });
  const retenir = () => { if (p) brouillons.set(p.id, texte); };
  function fini(): void {
    if (!p) return;
    repondu(p.id);
    brouillons.delete(p.id);
    dire('Noté : tu as répondu.');
    onfermer();
  }
  const titre = $derived(p ? `${p.attend ? 'Répondre' : 'Écrire'} à ${p.prenom}` : 'Répondre');
</script>

<Volet ouvert={ouvert && !!p} {onfermer} label={titre}>
  {#if p}
    <div class="formulaire">
      <h2>{titre}</h2>
      {#if p.question}<p class="question">« {p.question} »</p>{/if}
      <textarea class="champ" rows="6" aria-label="Ta réponse" placeholder="Écris comme tu lui parlerais." bind:value={texte} oninput={retenir}></textarea>
      <button type="button" class="lien gauche" aria-expanded={versets} onclick={() => (versets = !versets)}>Ajouter un verset</button>
      {#if versets}
        <div class="puces">
          {#each VERSETS as v (v.ref)}<button type="button" class="puce" onclick={() => { texte = ajouter(texte, citation(v)); retenir(); versets = false; }}>{v.sujet} · {v.ref}</button>{/each}
        </div>
      {/if}
      {#if texte.trim()}
        <a class="valider" href={lienWhatsApp(texte)} target="_blank" rel="noopener noreferrer">Ouvrir WhatsApp</a>
      {:else}
        <button type="button" class="valider" disabled>Ouvrir WhatsApp</button>
      {/if}
      <div class="deux">
        {#if peutPartager()}<button type="button" class="bouton" disabled={!texte.trim()} onclick={() => partager(texte)}>Partager</button>{/if}
        <button type="button" class="bouton" class:seul={!peutPartager()} disabled={!texte.trim()} onclick={() => copier(texte, 'Réponse copiée')}>Copier</button>
      </div>
      <p class="discret">Rien ne part tout seul : tu choisis à qui et tu envoies.</p>
      {#if p.attend}<button type="button" class="bouton" onclick={fini}>J’ai répondu</button>{/if}
      <button type="button" class="lien" onclick={() => { onfermer(); routeur.aller(`/servir/retour?p=${p!.id}`); }}>Noter la conversation</button>
      <p class="discret verset-servir">« {REPONDRE.texte} » {REPONDRE.ref}</p>
    </div>
  {/if}
</Volet>
