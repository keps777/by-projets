import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { SUPABASE_CLE, SUPABASE_URL, modeServeur } from './config.ts';

let client: SupabaseClient | null = null;

/** Client Supabase (null en mode local). */
export function supabase(): SupabaseClient | null {
  if (!modeServeur) return null;
  // Flux « implicit » : le lien « mot de passe oublié » s'ouvre dans Safari, pas dans l'app installée qui l'a demandé.
  // Le fragment de l'adresse est lu par l'app elle-même (data/recuperation.ts), d'où detectSessionInUrl: false.
  client ??= createClient(SUPABASE_URL!, SUPABASE_CLE!, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false, flowType: 'implicit' } });
  return client;
}
