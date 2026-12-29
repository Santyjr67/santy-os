import { createClient, SupabaseClient } from '@supabase/supabase-js';
import type { AppState, SupabaseConfig } from '../types';

let cachedClient: SupabaseClient | null = null;
let cachedSignature = '';

export function resolveSupabaseCredentials(config?: Partial<SupabaseConfig>): {
  url: string;
  anonKey: string;
  userKey: string;
} {
  const envUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
  const envKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
  return {
    url: (config?.url || envUrl || '').trim(),
    anonKey: (config?.anonKey || envKey || '').trim(),
    userKey: (config?.userKey || 'santy-main').trim(),
  };
}

export function isSupabaseConfigured(config?: Partial<SupabaseConfig>): boolean {
  const { url, anonKey } = resolveSupabaseCredentials(config);
  return Boolean(url && anonKey && url.startsWith('http'));
}

export function getSupabaseClient(config?: Partial<SupabaseConfig>): SupabaseClient | null {
  const { url, anonKey } = resolveSupabaseCredentials(config);
  if (!url || !anonKey || !url.startsWith('http')) return null;

  const signature = `${url}|${anonKey}`;
  if (cachedClient && cachedSignature === signature) return cachedClient;

  cachedClient = createClient(url, anonKey);
  cachedSignature = signature;
  return cachedClient;
}

export async function testSupabaseConnection(config: SupabaseConfig): Promise<{
  ok: boolean;
  message: string;
}> {
  const client = getSupabaseClient(config);
  if (!client) {
    return { ok: false, message: 'Ingresa una URL y una clave anon válida de Supabase.' };
  }
  try {
    const { error } = await client
      .from('santy_state')
      .select('user_key, updated_at')
      .eq('user_key', config.userKey || 'santy-main')
      .maybeSingle();

    if (error) {
      return {
        ok: false,
        message: `Error de Supabase: ${error.message}. Verifica que hayas ejecutado supabase/schema.sql.`,
      };
    }
    return { ok: true, message: 'Conexión establecida con Supabase correctamente.' };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : 'No se pudo conectar con Supabase.',
    };
  }
}

export async function pushStateToSupabase(state: AppState): Promise<{
  ok: boolean;
  syncedAt?: string;
  error?: string;
}> {
  const client = getSupabaseClient(state.supabase);
  if (!client) return { ok: false, error: 'Supabase no está configurado.' };

  const { userKey } = resolveSupabaseCredentials(state.supabase);
  const now = new Date().toISOString();

  // No subir claves sensibles al payload remoto
  const sanitizedPayload: AppState = {
    ...state,
    supabase: {
      ...state.supabase,
      url: '',
      anonKey: '',
      lastSyncedAt: now,
    },
    updatedAt: now,
  };

  try {
    const { error } = await client.from('santy_state').upsert(
      {
        user_key: userKey,
        payload: sanitizedPayload,
        updated_at: now,
      },
      { onConflict: 'user_key' }
    );

    if (error) return { ok: false, error: error.message };
    return { ok: true, syncedAt: now };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Error al sincronizar.',
    };
  }
}

export async function pullStateFromSupabase(config: SupabaseConfig): Promise<{
  ok: boolean;
  data?: AppState;
  error?: string;
}> {
  const client = getSupabaseClient(config);
  if (!client) return { ok: false, error: 'Supabase no está configurado.' };

  const { userKey } = resolveSupabaseCredentials(config);

  try {
    const { data, error } = await client
      .from('santy_state')
      .select('payload, updated_at')
      .eq('user_key', userKey)
      .maybeSingle();

    if (error) return { ok: false, error: error.message };
    if (!data?.payload) {
      return { ok: false, error: 'Aún no hay datos guardados en la nube para esa clave.' };
    }

    const remote = data.payload as AppState;
    return {
      ok: true,
      data: {
        ...remote,
        supabase: {
          ...config,
          lastSyncedAt: data.updated_at || new Date().toISOString(),
        },
      },
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Error al descargar datos.',
    };
  }
}
