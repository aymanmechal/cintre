import { useEffect, useState, useSyncExternalStore } from 'react';
import {
  getPhotoVersion,
  subscribeToPhotoChanges,
} from '../../../shared/photos/utils/photoChanges';
import { listPhotoIds } from '../../../shared/photos/utils/photoStore';

export function usePhotoCount(): number | null {
  const [count, setCount] = useState<number | null>(null);
  const photoVersion = useSyncExternalStore(subscribeToPhotoChanges, getPhotoVersion);

  useEffect(() => {
    let isCancelled = false;
    void listPhotoIds()
      .then((photoIds) => {
        if (!isCancelled) setCount(photoIds.length);
      })
      .catch(() => undefined);
    return () => {
      isCancelled = true;
    };
  }, [photoVersion]);

  return count;
}
