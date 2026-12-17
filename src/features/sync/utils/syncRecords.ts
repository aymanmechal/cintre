import { parseTastes } from '../../../entities/outfit/utils/tastes';
import { readStoredTastes } from '../../../entities/outfit/utils/tasteStorage';
import { parseOutfitTrash, parseOutfits } from '../../../entities/outfit/utils/outfitStorage';
import type { Outfit, TrashedOutfit } from '../../../entities/outfit/types/outfit';
import type { Tastes } from '../../../entities/outfit/types/tastes';
import {
  parseArchive,
  parseTrash,
  parseWardrobe,
} from '../../../entities/piece/utils/wardrobeStorage';
import type {
  ArchivedItem,
  TrashedItem,
  WardrobeItem,
} from '../../../entities/piece/types/wardrobe';
import { parseWornLog } from '../../../entities/worn-log/utils/wornLogStorage';
import type { WornEntry } from '../../../entities/worn-log/types/wornLog';
import { RecordList, SyncTable, type CloudContent, type SyncRecord } from '../types/sync';

export const TASTES_SETTING_ID = 'tastes';

// Groupes de lignes dans l'ordre des listes de l'app. prepends : l'app ajoute en tête.
export const RECORD_GROUPS = [
  { table: SyncTable.Pieces, list: RecordList.Active, prepends: false },
  { table: SyncTable.Pieces, list: RecordList.Archive, prepends: true },
  { table: SyncTable.Pieces, list: RecordList.Trash, prepends: true },
  { table: SyncTable.Outfits, list: RecordList.Active, prepends: true },
  { table: SyncTable.Outfits, list: RecordList.Trash, prepends: true },
  { table: SyncTable.WornEntries, list: RecordList.Active, prepends: false },
  { table: SyncTable.Settings, list: RecordList.Active, prepends: false },
] as const;

export function recordKey(record: Pick<SyncRecord, 'table' | 'id'>): string {
  return `${record.table}:${record.id}`;
}

function pieceRecord(list: RecordList, item: WardrobeItem, data: unknown): SyncRecord {
  return { table: SyncTable.Pieces, id: String(item.piece.id), list, data };
}

// Une pièce, une tenue ou un port en double : le premier gagne (garde-robe, puis archives,
// puis corbeille), comme dans legacy_records côté base.
export function contentToRecords(content: CloudContent): SyncRecord[] {
  const records = [
    ...content.wardrobe.map((item) => pieceRecord(RecordList.Active, item, item)),
    ...content.archive.map((archived) => pieceRecord(RecordList.Archive, archived.item, archived)),
    ...content.trash.map((trashed) => pieceRecord(RecordList.Trash, trashed.item, trashed)),
    ...content.outfits.map((outfit) => ({
      table: SyncTable.Outfits,
      id: outfit.id,
      list: RecordList.Active,
      data: outfit,
    })),
    ...(content.outfitTrash ?? []).map((trashed) => ({
      table: SyncTable.Outfits,
      id: trashed.outfit.id,
      list: RecordList.Trash,
      data: trashed,
    })),
    ...content.wornLog.map((entry) => ({
      table: SyncTable.WornEntries,
      id: entry.id,
      list: RecordList.Active,
      data: entry,
    })),
    ...(content.tastes
      ? [
          {
            table: SyncTable.Settings,
            id: TASTES_SETTING_ID,
            list: RecordList.Active,
            data: content.tastes,
          },
        ]
      : []),
  ];
  const seen = new Set<string>();
  return records.filter((record) => {
    const key = recordKey(record);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

// Les lignes de l'appareil. Les goûts sont relus ici : ils ne passent pas par l'état React.
export function readLocalRecords(content: CloudContent): SyncRecord[] {
  return contentToRecords({ ...content, tastes: readStoredTastes() });
}

function parseOne(record: SyncRecord): CloudContent | null {
  const empty = { wardrobe: [], trash: [], archive: [], outfits: [], wornLog: [] };
  const value = [record.data];
  switch (`${record.table}/${record.list}`) {
    case `${SyncTable.Pieces}/${RecordList.Active}`:
      return { ...empty, wardrobe: parseWardrobe(value) };
    case `${SyncTable.Pieces}/${RecordList.Archive}`:
      return { ...empty, archive: parseArchive(value) };
    case `${SyncTable.Pieces}/${RecordList.Trash}`:
      return { ...empty, trash: parseTrash(value) };
    case `${SyncTable.Outfits}/${RecordList.Active}`:
      return { ...empty, outfits: parseOutfits(value) };
    case `${SyncTable.Outfits}/${RecordList.Trash}`:
      return { ...empty, outfitTrash: parseOutfitTrash(value) };
    case `${SyncTable.WornEntries}/${RecordList.Active}`:
      return { ...empty, wornLog: parseWornLog(value) };
    case `${SyncTable.Settings}/${RecordList.Active}`:
      return record.id === TASTES_SETTING_ID
        ? { ...empty, tastes: parseTastes(record.data) }
        : null;
    default:
      return null;
  }
}

// La ligne lue par les mêmes règles que localStorage. null si l'app ne sait pas la lire.
export function readRecord(record: SyncRecord): SyncRecord | null {
  const content = parseOne(record);
  if (!content) return null;
  const [parsed] = contentToRecords(content);
  return parsed && parsed.id === record.id ? parsed : null;
}

export function recordsToContent(records: readonly SyncRecord[]): CloudContent {
  const pick = <Data>(table: SyncTable, list: RecordList) =>
    records
      .filter((record) => record.table === table && record.list === list)
      .map((record) => record.data as Data);
  const [tastes] = pick<Tastes>(SyncTable.Settings, RecordList.Active);
  return {
    wardrobe: pick<WardrobeItem>(SyncTable.Pieces, RecordList.Active),
    trash: pick<TrashedItem>(SyncTable.Pieces, RecordList.Trash),
    archive: pick<ArchivedItem>(SyncTable.Pieces, RecordList.Archive),
    outfits: pick<Outfit>(SyncTable.Outfits, RecordList.Active),
    outfitTrash: pick<TrashedOutfit>(SyncTable.Outfits, RecordList.Trash),
    wornLog: pick<WornEntry>(SyncTable.WornEntries, RecordList.Active),
    ...(tastes ? { tastes } : {}),
  };
}

function stableStringify(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(',')}]`;
  if (typeof value === 'object' && value !== null) {
    const entries = Object.entries(value)
      .filter(([, field]) => field !== undefined)
      .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
    return `{${entries.map(([key, field]) => `${JSON.stringify(key)}:${stableStringify(field)}`).join(',')}}`;
  }
  return JSON.stringify(value) ?? 'null';
}

// cyrb53 : empreinte courte, assez sûre pour repérer un changement.
export function fingerprint(value: unknown): string {
  const text = stableStringify(value);
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let index = 0; index < text.length; index += 1) {
    const code = text.charCodeAt(index);
    h1 = Math.imul(h1 ^ code, 2654435761);
    h2 = Math.imul(h2 ^ code, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
}

export function recordFingerprint(record: SyncRecord): string {
  return fingerprint({ list: record.list, data: record.data });
}
