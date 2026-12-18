import { describe, expect, it } from 'vitest';
import { ArchiveReason } from '../../../entities/piece/constants/wardrobe';
import { makeOutfit, makeWardrobeItem } from '../../../test/factories';
import { FirstStep, FirstStepStatus } from '../constants/firstSteps';
import {
  countDoneSteps,
  getFirstStepStatuses,
  isFirstStepsHidden,
  type FirstStepsData,
} from './firstSteps';

const EMPTY: FirstStepsData = {
  items: [],
  trash: [],
  archive: [],
  outfits: [],
  outfitTrash: [],
  wornEntries: [],
};

const shirt = makeWardrobeItem({ id: -1700000000001 });
const jeans = makeWardrobeItem({ id: -1700000000002 });

describe('getFirstStepStatuses', () => {
  it('commence par la pièce, les deux autres étapes attendent', () => {
    expect(getFirstStepStatuses(EMPTY)).toEqual({
      [FirstStep.AddPiece]: FirstStepStatus.Todo,
      [FirstStep.CreateOutfit]: FirstStepStatus.Blocked,
      [FirstStep.LogWorn]: FirstStepStatus.Blocked,
    });
  });

  it('demande au moins deux pièces pour une tenue', () => {
    const one = getFirstStepStatuses({ ...EMPTY, items: [shirt] });
    const two = getFirstStepStatuses({ ...EMPTY, items: [shirt, jeans] });
    expect(one[FirstStep.AddPiece]).toBe(FirstStepStatus.Done);
    expect(one[FirstStep.CreateOutfit]).toBe(FirstStepStatus.Blocked);
    expect(two[FirstStep.CreateOutfit]).toBe(FirstStepStatus.Todo);
  });

  it('coche tout pour un compte déjà rempli', () => {
    const statuses = getFirstStepStatuses({
      ...EMPTY,
      items: [shirt, jeans],
      outfits: [makeOutfit({ id: 'a' })],
      wornEntries: [{ id: 'w', date: '2026-12-01', outfitId: 'a' }],
    });
    expect(countDoneSteps(statuses)).toBe(3);
  });

  it('compte aussi les pièces et tenues archivées ou à la corbeille', () => {
    const statuses = getFirstStepStatuses({
      ...EMPTY,
      archive: [{ item: shirt, reason: ArchiveReason.Sold, archivedOn: '2026-11-01' }],
      outfitTrash: [{ outfit: makeOutfit(), deletedOn: '2026-12-01' }],
    });
    expect(statuses[FirstStep.AddPiece]).toBe(FirstStepStatus.Done);
    expect(statuses[FirstStep.CreateOutfit]).toBe(FirstStepStatus.Done);
  });

  it('ignore la démo', () => {
    const statuses = getFirstStepStatuses({
      ...EMPTY,
      items: [makeWardrobeItem({ id: -1 }), makeWardrobeItem({ id: -2 })],
      outfits: [makeOutfit({ id: 'demo-outfit-1' })],
      wornEntries: [{ id: 'w', date: '2026-12-01', outfitId: 'demo-outfit-1' }],
    });
    expect(countDoneSteps(statuses)).toBe(0);
  });
});

describe('isFirstStepsHidden', () => {
  it('ne masque que pour la valeur écrite par « Masquer »', () => {
    expect(isFirstStepsHidden('hidden')).toBe(true);
    expect(isFirstStepsHidden(null)).toBe(false);
    expect(isFirstStepsHidden(true)).toBe(false);
    expect(isFirstStepsHidden({ hidden: true })).toBe(false);
  });
});
