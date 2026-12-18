import { useEffect, useState } from 'react';
import { PersistRequest } from '../constants/dataStatus';

export interface DeviceStorage {
  usage: number | null;
  isPersisted: boolean | null;
  canAskPersistence: boolean;
  persistRequest: PersistRequest;
  askPersistence: () => void;
}

function getStorageManager(): StorageManager | null {
  return 'storage' in navigator ? navigator.storage : null;
}

export function useDeviceStorage(): DeviceStorage {
  const [usage, setUsage] = useState<number | null>(null);
  const [isPersisted, setIsPersisted] = useState<boolean | null>(null);
  const [persistRequest, setPersistRequest] = useState(PersistRequest.Idle);
  const storage = getStorageManager();

  useEffect(() => {
    const manager = getStorageManager();
    if (!manager) return;
    let isCancelled = false;
    if (typeof manager.estimate === 'function') {
      void manager
        .estimate()
        .then((estimate) => {
          if (!isCancelled) setUsage(estimate.usage ?? null);
        })
        .catch(() => undefined);
    }
    if (typeof manager.persisted === 'function') {
      void manager
        .persisted()
        .then((persisted) => {
          if (!isCancelled) setIsPersisted(persisted);
        })
        .catch(() => undefined);
    }
    return () => {
      isCancelled = true;
    };
  }, []);

  const askPersistence = () => {
    if (!storage) return;
    void storage
      .persist()
      .then((granted) => {
        setIsPersisted(granted);
        setPersistRequest(granted ? PersistRequest.Granted : PersistRequest.Refused);
      })
      .catch(() => setPersistRequest(PersistRequest.Refused));
  };

  return {
    usage,
    isPersisted,
    canAskPersistence: typeof storage?.persist === 'function',
    persistRequest,
    askPersistence,
  };
}
