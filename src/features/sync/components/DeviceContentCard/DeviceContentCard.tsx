import { DeviceMobileIcon } from '@phosphor-icons/react';
import { useMemo } from 'react';
import { LOCAL_DATA_KINDS, LOCAL_DATA_LABELS, PHOTO_COUNT_LABEL } from '../../constants/dataStatus';
import { useLocalContent } from '../../hooks/useLocalContent';
import { usePhotoCount } from '../../hooks/usePhotoCount';
import { countLocalData } from '../../utils/dataStatus';
import { DataStatusCard } from '../DataStatusCard/DataStatusCard';
import styles from './DeviceContentCard.module.css';

export function DeviceContentCard() {
  const { content } = useLocalContent();
  const counts = useMemo(() => countLocalData(content), [content]);
  const photoCount = usePhotoCount();
  const rows = [
    ...LOCAL_DATA_KINDS.map((kind) => ({ label: LOCAL_DATA_LABELS[kind], value: counts[kind] })),
    { label: PHOTO_COUNT_LABEL, value: photoCount ?? '…' },
  ];

  return (
    <DataStatusCard icon={DeviceMobileIcon} title="Sur cet appareil">
      <p>Tout est enregistré ici, même sans connexion.</p>
      <dl className={styles.list}>
        {rows.map(({ label, value }) => (
          <div key={label} className={styles.row}>
            <dt>{label}</dt>
            <dd className={styles.value}>{value}</dd>
          </div>
        ))}
      </dl>
    </DataStatusCard>
  );
}
