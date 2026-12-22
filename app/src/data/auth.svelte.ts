// Authentification (e-mail + mot de passe) et ouverture de la base locale de l'utilisateur.
import { ID_LOCAL, modeServeur } from './config.ts';
import { magasin } from './magasin.svelte.ts';
import { supabase } from './supabase.ts';
import { donneesDeDepart } from './seed.ts';
import { lireLien } from './recuperation.ts';

// Jetons du lien de récupération : gardés pour cet onglet seulement (ils survivent à un rechargement, pas à sa fermeture).
const CLE_RECUP = 'luther-life:recuperation';

class Session {
  /** 'demarrage' → 'deconnecte' ou 'connecte'. */
  etat = $state<'demarrage' | 'deconnecte' | 'connecte'>('demarrage');
  erreur = $state<string | null>(null);
  email = $state<string | null>(null);
  /** Arrivé par le lien « mot de passe oublié » : l'écran de connexion demande le nouveau mot de passe. */
  recuperation = $state(false);

  async demarrer(): Promise<void> {
    if (!modeServeur) { await this.#ouvrirLocal(); return; }
    const sb = supabase()!;
    const lien = lireLien(location.hash);
    if (lien) {
      // Les jetons ne restent ni dans l'adresse ni dans l'historique.
      history.replaceState(history.state, '', location.pathname + location.search);
      if (lien.type === 'recuperation') sessionStorage.setItem(CLE_RECUP, JSON.stringify(lien));
      else this.erreur = 'Ce lien a expiré ou a déjà servi. Demandes-en un nouveau.';
    }
    this.recuperation = sessionStorage.getItem(CLE_RECUP) !== null;
    const { data } = await sb.auth.getSession();
    if (this.recuperation) this.etat = 'deconnecte';
    else if (data.session) await this.#ouvrir(data.session.user.id, data.session.user.email ?? null);
    else {
      // Hors ligne avec une session expirée : on garde l'accès aux données déjà présentes sur l'appareil.
      const dernier = localStorage.getItem('luther-life:dernier-utilisateur');
      if (dernier && typeof navigator !== 'undefined' && !navigator.onLine) await this.#ouvrir(dernier, null);
      else this.etat = 'deconnecte';
    }
    sb.auth.onAuthStateChange((evt) => { if (evt === 'SIGNED_OUT') { void magasin.fermer(); this.etat = 'deconnecte'; } });
  }

  async connecter(email: string, motDePasse: string): Promise<boolean> {
    this.erreur = null;
    const { data, error } = await supabase()!.auth.signInWithPassword({ email, password: motDePasse });
    if (error || !data.user) { this.erreur = traduire(error?.message); return false; }
    await this.#ouvrir(data.user.id, data.user.email ?? email);
    return true;
  }

  async creerCompte(prenom: string, email: string, motDePasse: string): Promise<boolean> {
    this.erreur = null;
    if (motDePasse.length < 12) { this.erreur = 'Le mot de passe doit contenir au moins 12 caractères.'; return false; }
    const sb = supabase()!;
    const { data, error } = await sb.auth.signUp({ email, password: motDePasse, options: { data: { prenom } } });
    if (error || !data.user) { this.erreur = traduire(error?.message); return false; }
    if (!data.session) { this.erreur = 'Le compte est créé, mais la confirmation d’adresse est encore activée dans Supabase.'; return false; }
    const r = await sb.rpc('initialiser_compte', { p_prenom: prenom });
    if (r.error) { this.erreur = traduire(r.error.message); return false; }
    await this.#ouvrir(data.user.id, email);
    return true;
  }

  /** Envoie le lien qui permet de choisir un nouveau mot de passe. */
  async demanderLien(email: string): Promise<boolean> {
    this.erreur = null;
    const { error } = await supabase()!.auth.resetPasswordForEmail(email, { redirectTo: `${location.origin}/` });
    if (error) { this.erreur = traduire(error.message); return false; }
    return true;
  }

  async changerMotDePasse(motDePasse: string): Promise<boolean> {
    this.erreur = null;
    if (motDePasse.length < 12) { this.erreur = 'Le mot de passe doit contenir au moins 12 caractères.'; return false; }
    const jetons = sessionStorage.getItem(CLE_RECUP);
    if (!jetons) { this.abandonnerRecuperation(); return false; }
    const sb = supabase()!;
    const { access_token, refresh_token } = JSON.parse(jetons) as { access_token: string; refresh_token: string };
    const ouverte = await sb.auth.setSession({ access_token, refresh_token });
    if (ouverte.error || !ouverte.data.user) {
      this.abandonnerRecuperation();
      this.erreur = 'Ce lien a expiré ou a déjà servi. Demandes-en un nouveau.';
      return false;
    }
    const { error } = await sb.auth.updateUser({ password: motDePasse });
    if (error) { this.erreur = traduire(error.message); return false; }
    this.abandonnerRecuperation();
    await this.#ouvrir(ouverte.data.user.id, ouverte.data.user.email ?? null);
    return true;
  }

  abandonnerRecuperation(): void {
    sessionStorage.removeItem(CLE_RECUP);
    this.recuperation = false;
  }

  async deconnecter(): Promise<void> {
    await supabase()?.auth.signOut();
    await magasin.fermer();
    this.etat = 'deconnecte';
  }

  async #ouvrir(userId: string, email: string | null): Promise<void> {
    localStorage.setItem('luther-life:dernier-utilisateur', userId);
    this.email = email;
    await magasin.ouvrir(userId);
    this.etat = 'connecte';
  }

  async #ouvrirLocal(): Promise<void> {
    await magasin.ouvrir(ID_LOCAL);
    if (!magasin.lignes.profils.length) {
      const d = donneesDeDepart(ID_LOCAL, 'Luther');
      magasin.ecrire('profils', d.profil);
      for (const r of d.rubriques) magasin.ecrire('rubriques', r);
      for (const p of d.projets) magasin.ecrire('projets', p);
      for (const p of d.points) magasin.ecrire('points_rapport', p);
      for (const p of d.presets) magasin.ecrire('presets_export', p);
      await magasin.terminerEcritures();
    }
    this.etat = 'connecte';
  }
}

function traduire(message?: string): string {
  if (!message) return 'Une erreur est survenue.';
  if (/invalid login/i.test(message)) return 'Adresse e-mail ou mot de passe incorrect.';
  if (/already registered|already been registered/i.test(message)) return 'Cette adresse a déjà un compte.';
  // « Database error saving new user » : la base refuse un deuxième compte (migration 0700).
  if (/signups? not allowed|disabled|database error saving new user|inscriptions sont fermées/i.test(message)) return 'Les inscriptions sont fermées.';
  if (/network|fetch/i.test(message)) return 'Pas de connexion réseau.';
  if (/rate limit|only request this after/i.test(message)) return 'Trop de demandes : réessaie dans une heure.';
  if (/not authorized/i.test(message)) return 'Supabase ne peut pas encore envoyer d’e-mail à cette adresse (envoi à configurer).';
  if (/should be different/i.test(message)) return 'Choisis un mot de passe différent de l’ancien.';
  return message;
}

export const session = new Session();
