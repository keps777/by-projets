<script lang="ts">
  // Connexion (planche Connexion) : se connecter ou créer le compte (une seule fois). Sans serveur (mode local), l'app
  // s'ouvre directement sur Le Fil : cet écran n'est jamais montré.
  import EcranPage from '../../ui/EcranPage.svelte';
  import Icone from '../../ui/Icone.svelte';
  import { couleurRubrique } from '../../ui/couleurs.ts';
  import { theme } from '../../ui/theme.svelte.ts';
  import { routeur, retourApresConnexion } from '../../routeur.svelte.ts';
  import { session } from '../../data/auth.svelte.ts';
  import { estInstallee } from './push.ts';
  import { dire } from '../../ui/toast.svelte.ts';

  let { params: _ = {} }: { params?: Record<string, string> } = $props();

  let creation = $state(routeur.params.get('creer') === '1');
  let prenom = $state('');
  let email = $state('');
  let motDePasse = $state('');
  let voir = $state(false);
  let occupe = $state(false);
  let oubli = $state(false);
  let envoye = $state(false);
  const nouveau = $derived(session.recuperation);

  const titre = $derived(`${creation ? prenom.trim() || 'Mon' : 'Luther'} Life`);
  const initiales = $derived(`${(creation ? prenom.trim().charAt(0) || 'M' : 'L').toUpperCase()}L`);
  const pret = $derived(
    nouveau ? motDePasse.length >= 12
    : oubli ? email.includes('@')
    : email.includes('@') && motDePasse.length > 0 && (!creation || (prenom.trim().length > 0 && motDePasse.length >= 12)));
  const libelle = $derived(
    occupe ? 'Un instant…' : nouveau ? 'Enregistrer le mot de passe' : oubli ? (envoye ? 'Renvoyer le lien' : 'Recevoir le lien') : creation ? 'Créer mon compte' : 'Se connecter');

  function basculerOubli(v: boolean): void {
    oubli = v; envoye = false; creation = false; motDePasse = ''; session.erreur = null;
  }

  async function valider(e: SubmitEvent): Promise<void> {
    e.preventDefault();
    if (!pret || occupe) return;
    occupe = true;
    try {
      if (nouveau) {
        if (await session.changerMotDePasse(motDePasse)) { dire('Mot de passe changé'); routeur.aller(retourApresConnexion.cible, true); }
      } else if (oubli) {
        envoye = await session.demanderLien(email.trim());
      } else if (creation) {
        if (await session.creerCompte(prenom.trim(), email.trim(), motDePasse)) routeur.aller(estInstallee() ? '/autoriser-notifications' : '/installer', true);
      } else if (await session.connecter(email.trim(), motDePasse)) routeur.aller(retourApresConnexion.cible, true);
    } finally { occupe = false; }
  }
</script>

<EcranPage onglets={false}>
  <div class="fond" aria-hidden="true">
    <span class="bulle a"></span>
    <span class="bulle b" style:--b={couleurRubrique('#34D1B6', theme.mode)}></span>
  </div>

  <div class="scene">
    <div class="marque">
      <span class="avatar titre">{initiales}</span>
      <h1 class="titre">{titre}</h1>
      <span class="serif devise">Diviser ma vie en plusieurs projets.</span>
    </div>

    {#if nouveau}
      <h2 class="titre sous">Nouveau mot de passe</h2>
    {:else if oubli}
      <h2 class="titre sous">Mot de passe oublié</h2>
    {:else}
    <div class="modes" role="tablist">
      <button type="button" role="tab" aria-selected={!creation} class:actif={!creation} onclick={() => (creation = false)}>Se connecter</button>
      <button type="button" role="tab" aria-selected={creation} class:actif={creation} onclick={() => (creation = true)}>Créer un compte</button>
    </div>
    {/if}

    <form class="champs" id="connexion" onsubmit={valider}>
      {#if creation}
        <label>Ton prénom
          <input bind:value={prenom} autocomplete="given-name" required />
          <span class="aide">Il devient le titre de l’app : « {titre} ».</span>
        </label>
      {/if}
      {#if !nouveau}
      <label>Adresse e-mail
        <input type="email" bind:value={email} autocomplete="email" placeholder="toi@exemple.com" required />
      </label>
      {/if}
      {#if !oubli || nouveau}
      <label>{nouveau ? 'Ton nouveau mot de passe' : 'Mot de passe'}
        <span class="mdp">
          <input type={voir ? 'text' : 'password'} bind:value={motDePasse} autocomplete={creation || nouveau ? 'new-password' : 'current-password'} minlength={creation || nouveau ? 12 : undefined} required />
          <button type="button" aria-pressed={voir} aria-label="Afficher le mot de passe" onclick={() => (voir = !voir)}><Icone nom="oeil" taille={20} /></button>
        </span>
        {#if creation || nouveau}<span class="aide">12 caractères ou plus. Une phrase de passe fonctionne très bien.</span>{/if}
      </label>
      {/if}
      {#if oubli && !nouveau}
        {#if envoye}
          <p class="info" role="status">Si c’est l’adresse de ton compte, un lien vient de partir. Ouvre l’e-mail, choisis ton nouveau mot de passe, puis connecte-toi ici.</p>
        {:else}
          <p class="info">Tu recevras un e-mail avec un lien pour choisir un nouveau mot de passe.</p>
        {/if}
        <button type="button" class="lien" onclick={() => basculerOubli(false)}>Retour à la connexion</button>
      {:else if !creation && !nouveau}
        <button type="button" class="lien" onclick={() => basculerOubli(true)}>Mot de passe oublié ?</button>
      {:else if nouveau}
        <button type="button" class="lien" onclick={() => session.abandonnerRecuperation()}>Annuler</button>
      {/if}
      {#if session.erreur}<p class="erreur" role="alert">{session.erreur}</p>{/if}
    </form>

    <div class="bas">
      <button type="submit" form="connexion" class="cta" disabled={!pret || occupe}>{libelle}</button>
      <span class="muted note">Tes données sont privées et protégées par ton compte. Aucune publicité, aucun suivi. Le seul e-mail possible est celui du mot de passe oublié. Un seul compte : l’inscription se ferme après sa création.</span>
    </div>
  </div>
</EcranPage>

<style>
  .fond { position: fixed; inset: 0; overflow: hidden; pointer-events: none; max-width: 480px; margin: 0 auto; }
  .bulle { position: absolute; border-radius: 50%; }
  .bulle.a { left: -90px; top: -110px; width: 420px; height: 420px; background: var(--halo-a); opacity: 0.8; }
  .bulle.b { right: -140px; bottom: 60px; width: 340px; height: 340px; background: var(--halo-b); opacity: 0.55; }
  /* Marges de la maquette : 64 px en haut, 24 px sur les côtés, 28 px en bas (la coque en donne 20, 16 et 24). */
  .scene { position: relative; flex: 1; display: flex; flex-direction: column; gap: 22px; padding: 44px 8px 4px; }
  .marque { display: flex; flex-direction: column; gap: 10px; align-items: flex-start; }
  .avatar { line-height: normal; width: 56px; height: 56px; border-radius: 18px; background: var(--accent); color: var(--accent-texte); font-size: 22px; display: flex; align-items: center; justify-content: center; }
  h1 { font-size: 40px; letter-spacing: -0.03em; line-height: 1; }
  .devise { font-size: 20px; color: color-mix(in srgb, var(--texte) 50%, var(--muted)); }
  .modes { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); background: color-mix(in srgb, var(--surface-2) 33%, var(--surface)); border-radius: 14px; padding: 4px; gap: 2px; }
  .modes button { height: 44px; border: 0; border-radius: 10px; background: transparent; color: var(--muted); font-size: 14px; font-weight: 600; }
  .modes button.actif { background: var(--ligne); color: var(--texte); }
  .champs { display: flex; flex-direction: column; gap: 12px; }
  label { display: flex; flex-direction: column; gap: 6px; font-size: 12px; font-weight: 600; color: var(--muted); }
  input { height: 52px; border-radius: 14px; border: 1px solid color-mix(in srgb, var(--ligne) 97%, var(--texte)); background: color-mix(in srgb, var(--surface) 60%, var(--fond)); font-size: 16px; padding: 0 14px; }
  .mdp { display: flex; align-items: center; height: 52px; border-radius: 14px; border: 1px solid color-mix(in srgb, var(--ligne) 97%, var(--texte)); background: color-mix(in srgb, var(--surface) 60%, var(--fond)); padding: 0 4px 0 14px; }
  input, .mdp { transition: border-color 0.18s ease; }
  input:focus, .mdp:focus-within { outline: none; border-color: var(--accent); }
  .mdp input { flex: 1; min-width: 0; height: 100%; border: 0; padding: 0; background: transparent; outline: none; }
  .mdp button { width: 44px; height: 44px; border: 0; background: transparent; color: var(--muted); display: flex; align-items: center; justify-content: center; }
  .aide { font-size: 12px; font-weight: 400; color: color-mix(in srgb, var(--faint) 50%, var(--muted)); }
  .sous { font-size: 22px; }
  .info { font-size: 14px; line-height: 1.5; color: var(--muted); }
  .lien { align-self: flex-start; min-height: 44px; border: 0; background: transparent; padding: 0; color: var(--texte); font-size: 14px; font-weight: 600; text-decoration: underline; }
  .erreur { color: var(--mauvais); font-size: 14px; font-weight: 600; }
  .bas { margin-top: auto; display: flex; flex-direction: column; gap: 10px; }
  .cta { height: 56px; border-radius: 18px; border: 0; background: var(--accent); color: var(--accent-texte); font-size: 16px; font-weight: 600; }
  .cta:disabled { opacity: 0.5; }
  .note { font-size: 12px; line-height: 1.5; text-align: center; color: color-mix(in srgb, var(--faint) 50%, var(--muted)); }
</style>
