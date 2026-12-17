import { useWornLog } from '../../../../entities/worn-log/context/useWornLog';
import { TrashIcon } from '@phosphor-icons/react';
import { IconButton } from '../../../../shared/ui/IconButton/IconButton';
import { IconButtonTone } from '../../../../shared/ui/IconButton/iconButtonTone';

interface DeleteWornEntryButtonProps {
  entryId: string;
  dateLabel: string;
}

export function DeleteWornEntryButton({ entryId, dateLabel }: DeleteWornEntryButtonProps) {
  const { deleteEntry } = useWornLog();

  return (
    <IconButton
      icon={TrashIcon}
      tone={IconButtonTone.Danger}
      isSmall
      label={`Supprimer l'entrée du ${dateLabel}`}
      onClick={() => deleteEntry(entryId)}
    />
  );
}
