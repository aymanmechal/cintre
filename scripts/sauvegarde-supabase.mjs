// Sauvegarde de la base Supabase de Cintré sur ce PC : tables public, liste des fichiers du bucket et photos.
// Lecture seule. Usage : node scripts/sauvegarde-supabase.mjs [dossier]
// Détail : docs/runbooks/sauvegarder.md
import { appendFile, mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import path from 'node:path';

const PROJECT_REF = process.env.SUPABASE_PROJECT_REF ?? 'pdurljcnffavtqvgtqdj';
const ROOT =
  process.argv[2] ??
  process.env.CINTRE_BACKUP_DIR ??
  path.join(homedir(), 'Documents', 'Cintré-sauvegardes');
const API = `https://api.supabase.com/v1/projects/${PROJECT_REF}`;
const STORAGE = `https://${PROJECT_REF}.supabase.co/storage/v1/object`;

async function readToken() {
  if (process.env.SUPABASE_ACCESS_TOKEN) return process.env.SUPABASE_ACCESS_TOKEN;
  return (await readFile(path.join(homedir(), '.supabase', 'access-token'), 'utf8')).trim();
}

async function callApi(token, route, init = {}) {
  const response = await fetch(`${API}${route}`, {
    ...init,
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
  });
  if (!response.ok) throw new Error(`${route} : ${response.status} ${await response.text()}`);
  return response.json();
}

function query(token, sql) {
  return callApi(token, '/database/query', {
    method: 'POST',
    body: JSON.stringify({ query: sql }),
  });
}

async function serviceRoleKey(token) {
  const keys = await callApi(token, '/api-keys?reveal=true');
  const key = keys.find((entry) => entry.name === 'service_role');
  if (!key) throw new Error('Clé service_role introuvable');
  return key.api_key;
}

async function fileSize(file) {
  return stat(file).then(
    (info) => info.size,
    () => -1,
  );
}

async function savePhoto(key, object) {
  const file = path.join(ROOT, 'photos', object.bucket_id, ...object.name.split('/'));
  const expected = Number(object.metadata?.size ?? -1);
  if ((await fileSize(file)) === expected) return false;
  const url = `${STORAGE}/${object.bucket_id}/${object.name.split('/').map(encodeURIComponent).join('/')}`;
  const response = await fetch(url, { headers: { apikey: key, Authorization: `Bearer ${key}` } });
  if (!response.ok) throw new Error(`Photo ${object.name} : ${response.status}`);
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, Buffer.from(await response.arrayBuffer()));
  return true;
}

async function backup() {
  const token = await readToken();
  const day = new Date().toISOString().slice(0, 10);
  const folder = path.join(ROOT, day);
  await mkdir(folder, { recursive: true });

  const tables = await query(
    token,
    "select table_name from information_schema.tables where table_schema = 'public' and table_type = 'BASE TABLE' order by 1",
  );
  const counts = {};
  for (const { table_name: name } of tables) {
    const [result] = await query(
      token,
      `select count(*)::int as n, coalesce(jsonb_agg(t), '[]'::jsonb) as rows from public."${name}" t`,
    );
    const file = path.join(folder, `${name}.json`);
    await writeFile(file, JSON.stringify(result.rows, null, 1));
    const written = JSON.parse(await readFile(file, 'utf8'));
    if (written.length !== result.n)
      throw new Error(`${name} : ${written.length} lignes sur ${result.n}`);
    counts[name] = result.n;
  }

  const objects = await query(
    token,
    'select bucket_id, name, created_at, updated_at, metadata from storage.objects order by bucket_id, name',
  );
  await writeFile(path.join(folder, 'storage-objects.json'), JSON.stringify(objects, null, 1));

  const key = await serviceRoleKey(token);
  let downloaded = 0;
  for (const object of objects) if (await savePhoto(key, object)) downloaded += 1;
  for (const object of objects) {
    const file = path.join(ROOT, 'photos', object.bucket_id, ...object.name.split('/'));
    if ((await fileSize(file)) !== Number(object.metadata?.size ?? -1)) {
      throw new Error(`Photo ${object.name} : taille différente`);
    }
  }

  const summary = {
    date: new Date().toISOString(),
    tables: counts,
    fichiers: objects.length,
    nouvellesPhotos: downloaded,
  };
  await writeFile(path.join(folder, 'resume.json'), JSON.stringify(summary, null, 1));
  return summary;
}

try {
  const summary = await backup();
  const line = `${summary.date} ok ${JSON.stringify(summary.tables)} fichiers=${summary.fichiers} nouvelles photos=${summary.nouvellesPhotos}`;
  await appendFile(path.join(ROOT, 'journal.txt'), `${line}\n`);
  console.log(line);
} catch (error) {
  await mkdir(ROOT, { recursive: true });
  await appendFile(
    path.join(ROOT, 'journal.txt'),
    `${new Date().toISOString()} ERREUR ${error.message}\n`,
  );
  console.error(error);
  process.exit(1);
}
