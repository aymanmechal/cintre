import { getSupabase } from '../../../shared/supabase/supabaseClient';
import {
  GET_SHARED_LOOK_FUNCTION,
  SHARED_LOOKS_TABLE,
  TOO_MANY_SHARES_ERROR,
  VOTE_SHARED_LOOK_FUNCTION,
} from '../constants/sharing';
import type { SharedLook } from '../types/sharing';
import { isShareId, TooManySharesError } from '../utils/sharing';

async function requireSupabase() {
  const supabase = await getSupabase();
  if (!supabase) throw new Error('Supabase indisponible');
  return supabase;
}

export async function createShare(title: string, looks: readonly SharedLook[]): Promise<string> {
  const supabase = await requireSupabase();
  const { data, error } = await supabase
    .from(SHARED_LOOKS_TABLE)
    .insert({ title, looks })
    .select('id')
    .single();
  if (error?.message === TOO_MANY_SHARES_ERROR) throw new TooManySharesError();
  if (error) throw error;
  return String(data.id);
}

export async function fetchSharedOutfit(shareId: string): Promise<unknown> {
  if (!isShareId(shareId)) return null;
  const supabase = await requireSupabase();
  const { data, error } = await supabase.rpc(GET_SHARED_LOOK_FUNCTION, {
    look_id: shareId,
  });
  if (error) throw error;
  return data;
}

export async function sendVote(shareId: string, voterId: string, choice: string): Promise<void> {
  const supabase = await requireSupabase();
  const { error } = await supabase.rpc(VOTE_SHARED_LOOK_FUNCTION, {
    look_id: shareId,
    voter_id: voterId,
    vote_choice: choice,
  });
  if (error) throw error;
}

export async function fetchMyShares(): Promise<unknown> {
  const supabase = await requireSupabase();
  const { data, error } = await supabase
    .from(SHARED_LOOKS_TABLE)
    .select('id, title, look_votes(choice)')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data;
}

export async function deleteShare(shareId: string): Promise<void> {
  const supabase = await requireSupabase();
  const { error } = await supabase.from(SHARED_LOOKS_TABLE).delete().eq('id', shareId);
  if (error) throw error;
}
