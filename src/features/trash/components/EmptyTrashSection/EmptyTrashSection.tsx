import { TrashIcon } from '@phosphor-icons/react';
import { Button } from '../../../../shared/ui/Button/Button';
import { ButtonVariant } from '../../../../shared/ui/Button/buttonStyle';
import { ConfirmDialog } from '../../../../shared/ui/ConfirmDialog/ConfirmDialog';

interface EmptyTrashSectionProps {
  isDialogOpen: boolean;
  onOpen: () => void;
  onCancel: () => void;
  onConfirm: () => void;
}

export function EmptyTrashSection({
  isDialogOpen,
  onOpen,
  onCancel,
  onConfirm,
}: EmptyTrashSectionProps) {
  return (
    <>
      <Button variant={ButtonVariant.Danger} onClick={onOpen}>
        <TrashIcon aria-hidden="true" />
        Vider la corbeille
      </Button>
      <ConfirmDialog
        isOpen={isDialogOpen}
        title="Vider la corbeille ?"
        message="Les pièces et les tenues de la corbeille seront supprimées pour de bon. Cette action est définitive."
        confirmLabel="Vider"
        isConfirming={false}
        onConfirm={onConfirm}
        onCancel={onCancel}
      />
    </>
  );
}
