import { PageHeader } from '../../../shared/ui/PageHeader/PageHeader';
import { formatPageTitle } from '../../../shared/utils/format';
import { DeviceContentCard } from '../components/DeviceContentCard/DeviceContentCard';
import { DeviceStorageCard } from '../components/DeviceStorageCard/DeviceStorageCard';
import { SafetyNetsCard } from '../components/SafetyNetsCard/SafetyNetsCard';
import { SyncStateCard } from '../components/SyncStateCard/SyncStateCard';
import styles from './DataStatusPage.module.css';

export function DataStatusPage() {
  return (
    <section>
      <title>{formatPageTitle('État de mes données')}</title>
      <PageHeader
        title="État de mes données"
        subtitle="Ce que Cintré garde, où, et ce qui le protège. Cette page ne change rien."
      />
      <div className={styles.cards}>
        <DeviceContentCard />
        <SyncStateCard />
        <SafetyNetsCard />
        <DeviceStorageCard />
      </div>
    </section>
  );
}
