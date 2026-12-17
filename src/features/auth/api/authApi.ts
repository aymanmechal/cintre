import { getSupabase, isSupabaseConfigured } from '../../../shared/supabase/supabaseClient';
import { AuthOutcome } from '../constants/auth';
import type { AccountFormValues, AuthResponse, AuthUser } from '../types/auth';
import { toAuthOutcome } from '../utils/authOutcome';
import { toAuthUser } from '../utils/authUser';

const FAILED: AuthResponse = { outcome: AuthOutcome.Failed, user: null };

export function isAuthAvailable(): boolean {
  return isSupabaseConfigured;
}

export async function loadCurrentUser(): Promise<AuthUser | null> {
  const supabase = await getSupabase();
  if (!supabase) return null;
  const { data } = await supabase.auth.getSession();
  return toAuthUser(data.session?.user);
}

export function listenToUserChanges(onChange: (user: AuthUser | null) => void): () => void {
  let stopped = false;
  let unsubscribe = () => {};
  void getSupabase().then((supabase) => {
    if (!supabase || stopped) return;
    const { data } = supabase.auth.onAuthStateChange((_event, session) =>
      onChange(toAuthUser(session?.user)),
    );
    unsubscribe = () => data.subscription.unsubscribe();
  });
  return () => {
    stopped = true;
    unsubscribe();
  };
}

export async function signUp(values: AccountFormValues): Promise<AuthResponse> {
  const supabase = await getSupabase();
  if (!supabase) return FAILED;
  try {
    const { data, error } = await supabase.auth.signUp({
      email: values.email.trim(),
      password: values.password,
      options: { data: { nickname: values.nickname.trim() } },
    });
    if (error) return { outcome: toAuthOutcome(error.code), user: null };
    if (!data.session) return { outcome: AuthOutcome.CheckInbox, user: null };
    return { outcome: AuthOutcome.SignedIn, user: toAuthUser(data.user) };
  } catch {
    return FAILED;
  }
}

export async function signIn(values: AccountFormValues): Promise<AuthResponse> {
  const supabase = await getSupabase();
  if (!supabase) return FAILED;
  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: values.email.trim(),
      password: values.password,
    });
    if (error) return { outcome: toAuthOutcome(error.code), user: null };
    return { outcome: AuthOutcome.SignedIn, user: toAuthUser(data.user) };
  } catch {
    return FAILED;
  }
}

export async function signOut(): Promise<void> {
  const supabase = await getSupabase();
  await supabase?.auth.signOut({ scope: 'local' });
}
