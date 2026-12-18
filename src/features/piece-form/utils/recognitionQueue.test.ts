import { describe, expect, it, vi } from 'vitest';
import { AiRefusal, AiRefusedError } from '../../../shared/supabase/aiFunctions';
import { RecognitionStop } from '../constants/batchImport';
import { recognizeInTurn } from './recognitionQueue';

function makeHandlers(recognize: (item: string) => Promise<unknown>) {
  return {
    recognize: vi.fn(recognize),
    shouldSkip: (item: string) => item === 'retirée',
    onStart: vi.fn(),
    onDone: vi.fn(),
  };
}

describe('recognizeInTurn', () => {
  it('reconnaît les photos l’une après l’autre et saute celles retirées', async () => {
    let running = 0;
    const handlers = makeHandlers(async (item) => {
      running += 1;
      expect(running).toBe(1);
      await Promise.resolve();
      running -= 1;
      return { title: `Pull ${item}` };
    });

    expect(await recognizeInTurn(['a', 'retirée', 'b'], handlers)).toBeNull();
    expect(handlers.recognize.mock.calls).toEqual([['a'], ['b']]);
    expect(handlers.onDone).toHaveBeenLastCalledWith(
      'b',
      expect.objectContaining({ title: 'Pull b' }),
    );
  });

  it('s’arrête au quota du jour sans essayer les suivantes', async () => {
    const handlers = makeHandlers(async (item) => {
      if (item === 'b') throw new AiRefusedError(AiRefusal.QuotaExceeded);
      return { title: 'Pull' };
    });

    expect(await recognizeInTurn(['a', 'b', 'c'], handlers)).toBe(RecognitionStop.QuotaExceeded);
    expect(handlers.recognize).toHaveBeenCalledTimes(2);
    expect(handlers.onDone).toHaveBeenLastCalledWith('b', null);
  });

  it('s’arrête aussi sur une autre erreur', async () => {
    const handlers = makeHandlers(() => Promise.reject(new Error('hors ligne')));
    expect(await recognizeInTurn(['a', 'b'], handlers)).toBe(RecognitionStop.Failed);
    expect(handlers.recognize).toHaveBeenCalledTimes(1);
  });
});
