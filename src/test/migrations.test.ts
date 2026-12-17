import { PGlite } from '@electric-sql/pglite';
import { describe, expect, it } from 'vitest';
import schemaSql from '../../supabase/schema.sql?raw';
import { SUPABASE_STUBS } from './supabaseStubs';

const migrations = Object.entries(
  import.meta.glob<string>('../../supabase/migrations/*.sql', {
    query: '?raw',
    import: 'default',
    eager: true,
  }),
)
  .sort(([a], [b]) => a.localeCompare(b))
  .map(([, sql]) => sql);

// Ce qui décrit la base : colonnes, contraintes, index, règles d'accès, droits, fonctions,
// déclencheurs et bucket.
const DESCRIBE_QUERIES = {
  columns: `select table_schema, table_name, column_name, data_type, is_nullable, column_default
    from information_schema.columns where table_schema in ('public', 'storage') order by 1, 2, 3`,
  constraints: `select conrelid::regclass::text as rel, conname, pg_get_constraintdef(oid) as def
    from pg_constraint where connamespace = 'public'::regnamespace order by 1, 2`,
  indexes: `select tablename, indexname, indexdef from pg_indexes
    where schemaname = 'public' order by 1, 2`,
  policies: `select schemaname, tablename, policyname, cmd, roles::text, qual, with_check
    from pg_policies order by 1, 2, 3`,
  tableGrants: `select grantee, table_schema, table_name, privilege_type
    from information_schema.role_table_grants
    where table_schema in ('public', 'storage') and grantee in ('anon', 'authenticated')
    order by 1, 2, 3, 4`,
  functions: `select p.proname, pg_get_function_identity_arguments(p.oid) as args,
      p.prosecdef, p.proconfig::text as config, md5(p.prosrc) as source,
      has_function_privilege('anon', p.oid, 'execute') as anon_can_run,
      has_function_privilege('authenticated', p.oid, 'execute') as user_can_run
    from pg_proc p where p.pronamespace = 'public'::regnamespace order by 1, 2`,
  triggers: `select tgrelid::regclass::text as rel, tgname, pg_get_triggerdef(oid) as def
    from pg_trigger where not tgisinternal order by 1, 2`,
  buckets: 'select * from storage.buckets order by id',
};

async function describeDatabase(sqlFiles: readonly string[]) {
  const db = new PGlite();
  await db.exec(SUPABASE_STUBS);
  for (const sql of sqlFiles) await db.exec(sql);
  const description: Record<string, unknown[]> = {};
  for (const [name, query] of Object.entries(DESCRIBE_QUERIES)) {
    description[name] = (await db.query(query)).rows;
  }
  await db.close();
  return description;
}

describe('migrations de la base', () => {
  it('rejouées dans l’ordre sur une base neuve, donnent le même état que schema.sql', async () => {
    const fromMigrations = await describeDatabase(migrations);
    const fromSchema = await describeDatabase([schemaSql]);

    expect(migrations.length).toBeGreaterThan(0);
    expect(fromMigrations).toEqual(fromSchema);
  }, 60_000);
});
