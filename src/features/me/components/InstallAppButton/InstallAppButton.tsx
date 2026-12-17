import { DeviceMobileIcon } from '@phosphor-icons/react';
import { useInstallPrompt } from '../../../../shared/pwa/useInstallPrompt';
import { Button } from '../../../../shared/ui/Button/Button';
import styles from './InstallAppButton.module.css';

export function InstallAppButton() {
  const { canInstall, install } = useInstallPrompt();

  if (!canInstall) return null;

  return (
    <Button className={styles.button} onClick={install}>
      <DeviceMobileIcon aria-hidden="true" />
      Installer Cintré sur cet appareil
    </Button>
  );
}
