import { describe, expect, it } from 'vitest';
import { makeOutfit, makeWardrobeItem } from '../../../test/factories';
import { LEGACY_STORAGE_LOCATION } from '../constants/sync';
import { buildCloudContent, parseCloudContent } from './cloudContent';

const CONTENT = {
  wardrobe: [makeWardrobeItem({ id: 1 })],
  trash: [],
  archive: [],
  outfits: [makeOutfit({ pieceIds: [1] })],
  wornLog: [],
};

describe('cloudContent', () => {
  it('relit ce qui a été envoyé, sans les photos', () => {
    const sent = buildCloudContent(CONTENT, '2025-03-10');
    expect(sent.photos).toEqual({});
    expect(parseCloudContent(JSON.parse(JSON.stringify(sent)))).toEqual(CONTENT);
  });

  it('ajoute un rangement à chaque pièce envoyée, pour les anciennes versions', () => {
    const trashed = { item: makeWardrobeItem({ id: 2 }), deletedOn: '2025-03-01' };
    const sent = buildCloudContent({ ...CONTENT, trash: [trashed] }, '2025-03-10');
    expect(sent.wardrobe[0]).toHaveProperty('location', LEGACY_STORAGE_LOCATION);
    expect(sent.trash[0].item).toHaveProperty('location', LEGACY_STORAGE_LOCATION);
  });

  it('ignore un contenu vide ou invalide', () => {
    expect(parseCloudContent(null)).toBeNull();
    expect(parseCloudContent({ version: 99 })).toBeNull();
  });
});
