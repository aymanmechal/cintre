import { ROUTES } from '../../../shared/routes';

export const FIRST_STEPS_STORAGE_KEY = 'cintre.firstSteps';

export const FIRST_STEPS_HIDDEN = 'hidden';

export const MIN_PIECES_FOR_OUTFIT = 2;

export enum FirstStepStatus {
  Done = 'done',
  Todo = 'todo',
  Blocked = 'blocked',
}

export enum FirstStep {
  AddPiece = 'addPiece',
  CreateOutfit = 'createOutfit',
  LogWorn = 'logWorn',
}

export const FIRST_STEPS: readonly FirstStep[] = [
  FirstStep.AddPiece,
  FirstStep.CreateOutfit,
  FirstStep.LogWorn,
];

export const FIRST_STEP_TITLES: Record<FirstStep, string> = {
  [FirstStep.AddPiece]: 'Ajoute ta première pièce',
  [FirstStep.CreateOutfit]: 'Compose ta première tenue',
  [FirstStep.LogWorn]: 'Note ce que tu portes un jour',
};

export const FIRST_STEP_HINTS: Record<FirstStep, string> = {
  [FirstStep.AddPiece]: 'Une photo et un type suffisent pour commencer.',
  [FirstStep.CreateOutfit]: 'Assemble des pièces qui vont bien ensemble.',
  [FirstStep.LogWorn]: 'Dans le calendrier, choisis un jour et la tenue portée.',
};

export const FIRST_STEP_BLOCKED_HINTS: Record<FirstStep, string> = {
  [FirstStep.AddPiece]: '',
  [FirstStep.CreateOutfit]: `Il te faut au moins ${MIN_PIECES_FOR_OUTFIT} pièces.`,
  [FirstStep.LogWorn]: 'Il te faut d’abord une tenue.',
};

export const FIRST_STEP_ACTIONS: Record<FirstStep, string> = {
  [FirstStep.AddPiece]: 'Ajouter',
  [FirstStep.CreateOutfit]: 'Composer',
  [FirstStep.LogWorn]: 'Noter',
};

export const FIRST_STEP_ROUTES: Record<FirstStep, string> = {
  [FirstStep.AddPiece]: ROUTES.addPiece,
  [FirstStep.CreateOutfit]: ROUTES.outfits,
  [FirstStep.LogWorn]: ROUTES.calendar,
};
