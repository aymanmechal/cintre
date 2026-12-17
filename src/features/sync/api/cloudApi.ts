import { getSupabase } from '../../../shared/supabase/supabaseClient';
import { CLOUD_TABLE } from '../constants/sync';

// Écrit le bloc user_data, gardé en miroir des lignes pour les anciennes versions de l'app.
export async function pushCloudContent(userId: string, content: unknown): Promise<void> {
  const supabase = await getSupabase();
  if (!supabase) return;
  const { error } = await supabase
    .from(CLOUD_TABLE)
    .upsert({ user_id: userId, content, updated_at: new Date().toISOString() });
  if (error) throw error;
}
