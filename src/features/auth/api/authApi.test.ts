import { describe, expect, it, vi } from 'vitest';
import { getSupabase } from '../../../shared/supabase/supabaseClient';
import { listenToUserChanges } from './authApi';

type AuthListener = (event: string, session: unknown) => void;

function fakeSupabase() {
  const unsubscribe = vi.fn();
  let listener: AuthListener = () => {};
  const onAuthStateChange = vi.fn((callback: AuthListener) => {
    listener = callback;
    return { data: { subscription: { unsubscribe } } };
  });
  const client = { auth: { onAuthStateChange } };
  vi.mocked(getSupabase).mockResolvedValue(client as never);
  return { onAuthStateChange, unsubscribe, emit: (session: unknown) => listener('', session) };
}

describe('listenToUserChanges', () => {
  it('suit le compte une fois supabase-js chargé, puis se désabonne', async () => {
    const supabase = fakeSupabase();
    const onChange = vi.fn();

    const stop = listenToUserChanges(onChange);
    await vi.waitFor(() => expect(supabase.onAuthStateChange).toHaveBeenCalled());
    supabase.emit({ user: { id: 'u1', email: 'a@b.fr', user_metadata: { nickname: 'Ay' } } });
    stop();

    expect(onChange).toHaveBeenCalledWith({ id: 'u1', email: 'a@b.fr', nickname: 'Ay' });
    expect(supabase.unsubscribe).toHaveBeenCalled();
  });

  it("ne s'abonne pas si on arrête avant le chargement", async () => {
    const supabase = fakeSupabase();

    listenToUserChanges(vi.fn())();
    await getSupabase();

    expect(supabase.onAuthStateChange).not.toHaveBeenCalled();
  });
});
