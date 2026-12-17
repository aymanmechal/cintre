import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { AppProviders } from '../app/AppProviders';
import { AppRoutes } from '../app/AppRoutes';
import {
  OUTFIT_TRASH_STORAGE_KEY,
  OUTFITS_STORAGE_KEY,
} from '../entities/outfit/constants/outfits';
import type { Outfit, TrashedOutfit } from '../entities/outfit/types/outfit';
import { WORN_LOG_STORAGE_KEY } from '../entities/worn-log/constants/wornLog';
import type { WornEntry } from '../entities/worn-log/types/wornLog';
import {
  ARCHIVE_STORAGE_KEY,
  TRASH_STORAGE_KEY,
  WARDROBE_STORAGE_KEY,
} from '../entities/piece/constants/wardrobe';
import type { ArchivedItem, TrashedItem, WardrobeItem } from '../entities/piece/types/wardrobe';

export interface StoredData {
  wardrobe?: WardrobeItem[];
  outfits?: Outfit[];
  wornLog?: WornEntry[];
  trash?: TrashedItem[];
  archive?: ArchivedItem[];
  outfitTrash?: TrashedOutfit[];
}

function seedStorage({
  wardrobe,
  outfits,
  wornLog,
  trash,
  archive,
  outfitTrash,
}: StoredData): void {
  if (wardrobe) localStorage.setItem(WARDROBE_STORAGE_KEY, JSON.stringify(wardrobe));
  if (outfits) localStorage.setItem(OUTFITS_STORAGE_KEY, JSON.stringify(outfits));
  if (wornLog) localStorage.setItem(WORN_LOG_STORAGE_KEY, JSON.stringify(wornLog));
  if (archive) localStorage.setItem(ARCHIVE_STORAGE_KEY, JSON.stringify(archive));
  if (trash) localStorage.setItem(TRASH_STORAGE_KEY, JSON.stringify(trash));
  if (outfitTrash) localStorage.setItem(OUTFIT_TRASH_STORAGE_KEY, JSON.stringify(outfitTrash));
}

function readStorage<T>(key: string): T {
  return JSON.parse(localStorage.getItem(key) ?? '[]') as T;
}

export function readStoredWardrobe(): WardrobeItem[] {
  return readStorage<WardrobeItem[]>(WARDROBE_STORAGE_KEY);
}

export function readStoredOutfits(): Outfit[] {
  return readStorage<Outfit[]>(OUTFITS_STORAGE_KEY);
}

export function readStoredWornLog(): WornEntry[] {
  return readStorage<WornEntry[]>(WORN_LOG_STORAGE_KEY);
}

export function readStoredTrash(): TrashedItem[] {
  return readStorage<TrashedItem[]>(TRASH_STORAGE_KEY);
}

export function readStoredOutfitTrash(): TrashedOutfit[] {
  return readStorage<TrashedOutfit[]>(OUTFIT_TRASH_STORAGE_KEY);
}

export function readStoredArchive(): ArchivedItem[] {
  return readStorage<ArchivedItem[]>(ARCHIVE_STORAGE_KEY);
}

export function renderApp(route: string, storedData: StoredData = {}) {
  seedStorage(storedData);
  const user = userEvent.setup();
  render(
    <AppProviders>
      <MemoryRouter initialEntries={[route]}>
        <AppRoutes />
      </MemoryRouter>
    </AppProviders>,
  );
  return { user };
}
