import { MagicWandIcon } from '@phosphor-icons/react';
import { AppFeature } from '../../../../../shared/constants/features';
import { ROUTES } from '../../../../../shared/routes';
import { ButtonSize } from '../../../../../shared/ui/Button/buttonStyle';
import { ButtonLink } from '../../../../../shared/ui/Button/ButtonLink';
import { isFeatureVisible } from '../../../../../shared/utils/featureFlags';

export function StylistLink() {
  if (!isFeatureVisible(AppFeature.Stylist)) return null;
  return (
    <ButtonLink to={ROUTES.stylist} size={ButtonSize.Small}>
      <MagicWandIcon aria-hidden="true" />
      Demander au styliste
    </ButtonLink>
  );
}
