import { createClient } from 'jsr:@supabase/supabase-js@2';

export const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

export function reply(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
  });
}

// Réservé aux comptes connectés : la clé anon seule ne suffit pas.
// Compte l'appel dans le quota du jour (public.use_ai_quota). Rend une réponse d'erreur, ou null si l'appel est permis.
export async function refuseWithoutQuota(
  request: Request,
  functionName: 'recognize' | 'stylist',
): Promise<Response | null> {
  const authorization = request.headers.get('Authorization') ?? '';
  const token = authorization.replace(/^Bearer /, '');
  const supabase = createClient(
    Deno.env.get('SUPABASE_URL') ?? '',
    Deno.env.get('SUPABASE_ANON_KEY') ?? '',
    { global: { headers: { Authorization: authorization } } },
  );
  const { data } = await supabase.auth.getUser(token);
  if (!data.user) return reply({ error: 'signed_out' }, 401);
  const { data: allowed, error } = await supabase.rpc('use_ai_quota', {
    function_name: functionName,
  });
  if (error) {
    console.error(error);
    return reply({ error: 'quota_failed' }, 500);
  }
  return allowed === true ? null : reply({ error: 'quota_exceeded' }, 429);
}
