import { PGlite, type Transaction } from '@electric-sql/pglite';
import { beforeAll, describe, expect, it } from 'vitest';
import schemaSql from '../../supabase/schema.sql?raw';
import synchroV2Sql from '../../supabase/migrations/20261217210000_synchro_v2.sql?raw';

// Ce que Supabase fournit et que schema.sql suppose : rôles et droits par défaut, auth.uid(), storage.
const SUPABASE_STUBS = `
  create role anon;
  create role authenticated;
  create schema auth;
  create table auth.users (id uuid primary key);
  create function auth.uid() returns uuid language sql stable as
    $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
  grant usage on schema auth to anon, authenticated;
  grant execute on function auth.uid() to anon, authenticated;
  create schema storage;
  create table storage.buckets (
    id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]
  );
  create table storage.objects (bucket_id text, name text);
  create function storage.foldername(name text) returns text[] language sql as
    $$ select string_to_array(name, '/') $$;
  grant usage on schema public to anon, authenticated;
  alter default privileges in schema public grant all on tables to anon, authenticated;
  alter default privileges in schema public grant all on sequences to anon, authenticated;
  alter default privileges in schema public grant all on functions to anon, authenticated;
`;

const SHIRT = {
  piece: { id: -1, title: 'Chemise', pieceType: 'chemises', price: 30 },
  status: 'owned',
  availability: 'available',
  lastWornOn: null,
  location: 'armoire',
};
const BARE_PIECE = { piece: { id: 2 } };
const TRASHED = { item: { piece: { id: -3, title: 'Pull' } }, deletedOn: '2026-12-01' };
const ARCHIVED = {
  item: { piece: { id: -4, title: 'Jean' } },
  reason: 'vendue',
  archivedOn: '2026-11-02',
};
const NEWEST_OUTFIT = { id: 'o2', name: 'Tenue 2', pieceIds: [-1, 2] };
const OLDEST_OUTFIT = { id: 'o1', name: 'Tenue 1', pieceIds: [-1] };
const WORN = { id: 'w1', date: '2026-11-11', outfitId: 'o1' };

const BLOCK = {
  version: 2,
  exportedOn: '2026-12-17',
  wardrobe: [SHIRT, BARE_PIECE, { piece: { id: 'texte' } }],
  trash: [TRASHED, { item: { piece: { id: 2, title: 'Doublon' } }, deletedOn: '2026-12-02' }],
  archive: [ARCHIVED],
  outfits: [NEWEST_OUTFIT, OLDEST_OUTFIT],
  wornLog: [WORN],
  photos: {},
  tastes: { liked: ['-1-2'], disliked: [] },
};

interface Row {
  id: string;
  list: string;
  data: Record<string, unknown>;
  deleted_at: string | null;
}

let db: PGlite;
let userCount = 0;

async function createUser(): Promise<string> {
  userCount += 1;
  const id = `00000000-0000-4000-8000-${String(userCount).padStart(12, '0')}`;
  await db.query('insert into auth.users (id) values ($1)', [id]);
  return id;
}

function asUser<Result>(userId: string, run: (tx: Transaction) => Promise<Result>) {
  return db.transaction(async (tx) => {
    await tx.query("select set_config('request.jwt.claim.sub', $1, true)", [userId]);
    await tx.exec('set local role authenticated');
    return run(tx);
  });
}

function writeBlock(userId: string, content: unknown) {
  return asUser(userId, (tx) =>
    tx.query(
      `insert into public.user_data (user_id, content) values ($1, $2)
       on conflict (user_id) do update set content = excluded.content, updated_at = now()`,
      [userId, JSON.stringify(content)],
    ),
  );
}

async function readRows(table: string, userId: string): Promise<Row[]> {
  const { rows } = await db.query<Row>(
    `select id, list, data, deleted_at from public.${table} where user_id = $1 order by created_at`,
    [userId],
  );
  return rows;
}

async function migrate(userId: string): Promise<unknown> {
  const { rows } = await db.query<{ result: unknown }>(
    'select public.migrate_user_data($1) as result',
    [userId],
  );
  return rows[0].result;
}

async function readLegacyWrites(userId: string) {
  const { rows } = await db.query<{ applied: number; ignored: number }>(
    'select applied, ignored from public.legacy_writes where user_id = $1 order by id',
    [userId],
  );
  return rows;
}

async function migratedUser(): Promise<string> {
  const userId = await createUser();
  await writeBlock(userId, BLOCK);
  await migrate(userId);
  return userId;
}

beforeAll(async () => {
  db = new PGlite();
  await db.exec(SUPABASE_STUBS);
  await db.exec(schemaSql);
}, 60_000);

describe('migration du bloc user_data vers les lignes', () => {
  it('copie chaque élément tel quel, avec sa liste', async () => {
    const userId = await createUser();
    await writeBlock(userId, BLOCK);

    expect(await migrate(userId)).toEqual({ applied: 8, ignored: 0 });

    expect(await readRows('pieces', userId)).toEqual([
      expect.objectContaining({ id: '-3', list: 'trash', data: TRASHED }),
      expect.objectContaining({ id: '-4', list: 'archive', data: ARCHIVED }),
      expect.objectContaining({ id: '-1', list: 'active', data: SHIRT, deleted_at: null }),
      expect.objectContaining({ id: '2', list: 'active', data: BARE_PIECE }),
    ]);
    expect((await readRows('outfits', userId)).map((row) => row.data)).toEqual([
      OLDEST_OUTFIT,
      NEWEST_OUTFIT,
    ]);
    expect((await readRows('worn_entries', userId)).map((row) => row.data)).toEqual([WORN]);
    expect(await readRows('user_settings', userId)).toEqual([
      expect.objectContaining({ id: 'tastes', data: BLOCK.tastes }),
    ]);
  });

  it('se rejoue sans rien changer, et ne touche pas à user_data', async () => {
    const userId = await migratedUser();
    const before = await readRows('pieces', userId);

    expect(await migrate(userId)).toBeNull();

    expect(await readRows('pieces', userId)).toEqual(before);
    const { rows } = await db.query<{ content: unknown; history: number }>(
      `select content, (select count(*)::int from public.user_data_history where user_id = $1) as history
       from public.user_data where user_id = $1`,
      [userId],
    );
    expect(rows[0]).toEqual({ content: BLOCK, history: 0 });
  });

  it('marque un compte sans bloc comme migré', async () => {
    const userId = await createUser();

    expect(await migrate(userId)).toEqual({ applied: 0, ignored: 0 });
    expect(await migrate(userId)).toBeNull();
  });

  it("est ouverte à l'app pour son seul compte", async () => {
    const userId = await createUser();
    await writeBlock(userId, BLOCK);

    const result = await asUser(userId, (tx) =>
      tx.query<{ result: unknown }>('select public.migrate_my_user_data() as result'),
    );

    expect(result.rows[0].result).toEqual({ applied: 8, ignored: 0 });
    await expect(
      asUser(userId, (tx) => tx.query('select public.migrate_user_data($1)', [userId])),
    ).rejects.toThrow(/permission denied/);
  });
});

describe('ancienne version qui écrit après la migration', () => {
  it('reprend les ajouts et les modifications, ignore les retraits', async () => {
    const userId = await migratedUser();
    const newPiece = { piece: { id: -9, title: 'Veste' }, location: 'armoire' };
    const renamed = { ...OLDEST_OUTFIT, name: 'Tenue du lundi' };

    await writeBlock(userId, {
      ...BLOCK,
      wardrobe: [...BLOCK.wardrobe, newPiece],
      outfits: [NEWEST_OUTFIT, renamed],
      wornLog: [],
    });

    expect((await readRows('pieces', userId)).map((row) => row.id)).toContain('-9');
    expect((await readRows('outfits', userId)).map((row) => row.data)).toContainEqual(renamed);
    expect(await readRows('worn_entries', userId)).toEqual([
      expect.objectContaining({ id: 'w1', deleted_at: null }),
    ]);
    expect(await readLegacyWrites(userId)).toEqual([{ applied: 2, ignored: 1 }]);
  });

  it('reprend le premier bloc écrit pour un compte migré sans bloc', async () => {
    const userId = await createUser();
    await migrate(userId);

    await writeBlock(userId, BLOCK);

    const migrated = await migratedUser();
    const ids = async (owner: string) => (await readRows('pieces', owner)).map((row) => row.id);
    expect(await ids(userId)).toEqual(await ids(migrated));
    expect(await readLegacyWrites(userId)).toEqual([{ applied: 8, ignored: 0 }]);
  });

  it('garde la version de la v2 quand la ligne a changé depuis', async () => {
    const userId = await migratedUser();
    await asUser(userId, (tx) =>
      tx.query('update public.outfits set data = data || \'{"name":"Nom v2"}\' where id = \'o1\''),
    );

    await writeBlock(userId, {
      ...BLOCK,
      outfits: [NEWEST_OUTFIT, { ...OLDEST_OUTFIT, name: 'Nom ancienne version' }],
    });

    const outfit = (await readRows('outfits', userId)).find((row) => row.id === 'o1');
    expect(outfit?.data.name).toBe('Nom v2');
    expect(await readLegacyWrites(userId)).toEqual([{ applied: 0, ignored: 1 }]);
  });

  it('ne fait pas revenir une ligne supprimée', async () => {
    const userId = await migratedUser();
    await asUser(userId, (tx) =>
      tx.query("update public.worn_entries set deleted_at = now() where id = 'w1'"),
    );

    await writeBlock(userId, { ...BLOCK, wornLog: [{ ...WORN, date: '2026-11-12' }] });

    const [entry] = await readRows('worn_entries', userId);
    expect(entry.deleted_at).not.toBeNull();
    expect(entry.data).toEqual(WORN);
  });

  it('ne compte pas location comme un changement', async () => {
    const userId = await migratedUser();
    const { location: _location, ...shirtWithoutLocation } = SHIRT;

    await writeBlock(userId, { ...BLOCK, wardrobe: [shirtWithoutLocation, BARE_PIECE] });

    expect(await readLegacyWrites(userId)).toEqual([{ applied: 0, ignored: 0 }]);
  });

  it('ignore le miroir écrit par la v2 et les comptes pas encore migrés', async () => {
    const migrated = await migratedUser();
    const notMigrated = await createUser();
    const emptyBlock = { ...BLOCK, wardrobe: [], outfits: [], wornLog: [] };

    await writeBlock(migrated, { ...emptyBlock, syncVersion: 2 });
    await writeBlock(notMigrated, BLOCK);

    expect(await readRows('pieces', migrated)).toHaveLength(4);
    expect(await readLegacyWrites(migrated)).toEqual([]);
    expect(await readRows('pieces', notMigrated)).toEqual([]);
  });
});

describe("règles d'accès des lignes", () => {
  it('chaque compte ne voit que ses lignes', async () => {
    const userId = await migratedUser();
    const other = await createUser();

    const seen = await asUser(other, (tx) => tx.query('select id from public.pieces'));

    expect(seen.rows).toEqual([]);
    await expect(
      asUser(other, (tx) =>
        tx.query(`insert into public.pieces (user_id, id, data) values ($1, 'x', '{}')`, [userId]),
      ),
    ).rejects.toThrow(/row-level security/);
  });

  it('refuse la suppression et tout accès à anon', async () => {
    const userId = await migratedUser();

    await expect(asUser(userId, (tx) => tx.query('delete from public.pieces'))).rejects.toThrow(
      /permission denied/,
    );
    await expect(
      db.transaction(async (tx) => {
        await tx.exec('set local role anon');
        await tx.query('select * from public.outfits');
      }),
    ).rejects.toThrow(/permission denied/);
  });

  it('pose updated_at côté base', async () => {
    const userId = await createUser();

    await asUser(userId, (tx) =>
      tx.query(
        `insert into public.worn_entries (id, data, updated_at) values ('w', '{}', '2000-01-01')`,
      ),
    );

    const { rows } = await db.query<{ recent: boolean }>(
      `select updated_at > now() - interval '1 hour' as recent from public.worn_entries where user_id = $1`,
      [userId],
    );
    expect(rows).toEqual([{ recent: true }]);
  });

  it('la migration se rejoue sur une base qui l’a déjà', async () => {
    await expect(db.exec(synchroV2Sql)).resolves.toBeDefined();
  });
});
