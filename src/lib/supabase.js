import { createClient } from '@supabase/supabase-js';

// Gebruik deze client zodra je een echte gegevensroute aansluit.
// Het welkomstscherm werkt ook zonder Supabase-instellingen.
let client;

export function getSupabase() {
  if (client) return client;

  const url = import.meta.env.VITE_SUPABASE_URL?.trim();
  const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim();

  if (!url || !key) {
    throw new Error('Vul de Supabase-project-URL en publishable key in .env.local in en herstart de oplossing.');
  }

  client = createClient(url, key);
  return client;
}
