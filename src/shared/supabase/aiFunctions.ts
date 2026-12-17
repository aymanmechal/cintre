import { getSupabase } from './supabaseClient';

// Refus des fonctions Gemini (recognize, stylist) : compte non connecté ou quota du jour atteint.
export enum AiRefusal {
  SignedOut = 'signedOut',
  QuotaExceeded = 'quotaExceeded',
}

const REFUSAL_BY_STATUS: Partial<Record<number, AiRefusal>> = {
  401: AiRefusal.SignedOut,
  429: AiRefusal.QuotaExceeded,
};

export class AiRefusedError extends Error {
  readonly refusal: AiRefusal;

  constructor(refusal: AiRefusal) {
    super(refusal);
    this.refusal = refusal;
  }
}

export async function invokeAiFunction(
  name: string,
  body: Record<string, unknown>,
): Promise<unknown> {
  const supabase = await getSupabase();
  if (!supabase) throw new Error('Supabase indisponible');
  const { FunctionsHttpError } = await import('@supabase/supabase-js');
  const { data, error } = await supabase.functions.invoke(name, { body });
  if (error instanceof FunctionsHttpError) {
    const refusal = REFUSAL_BY_STATUS[(error.context as Response).status];
    if (refusal) throw new AiRefusedError(refusal);
  }
  if (error) throw error;
  return data;
}

export function readAiRefusal(error: unknown): AiRefusal | null {
  return error instanceof AiRefusedError ? error.refusal : null;
}
