'use client';

import Dialog, { type DialogProps } from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import { useId, type ReactNode } from 'react';
import { CampusVoicePrimaryBtn } from '../CampusVoicePrimaryBtn';
import { CampusVoiceSecondaryBtn } from '../CampusVoiceSecondaryBtn';

export type CampusVoiceConfirmDialogProps = Omit<DialogProps, 'title' | 'onClose' | 'children'> & {
  title: ReactNode;
  description?: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  /** Também é chamado ao fechar com Esc ou ao clicar fora. */
  onCancel: () => void;
};

/** Diálogo de confirmação (ex.: "Sair sem guardar?"). */
export function CampusVoiceConfirmDialog({
  title,
  description,
  confirmLabel = 'Confirmar',
  cancelLabel = 'Cancelar',
  onConfirm,
  onCancel,
  ...rest
}: CampusVoiceConfirmDialogProps) {
  const id = useId();
  const titleId = `${id}-title`;
  const descriptionId = `${id}-description`;

  return (
    <Dialog
      onClose={onCancel}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      fullWidth
      maxWidth="xs"
      {...rest}
    >
      <DialogTitle id={titleId}>{title}</DialogTitle>
      {description && (
        <DialogContent>
          <DialogContentText id={descriptionId}>{description}</DialogContentText>
        </DialogContent>
      )}
      <DialogActions sx={{ px: 3, pb: 3, gap: 1, flexWrap: 'wrap', '& > :not(style) ~ :not(style)': { ml: 0 } }}>
        {/* o cancelar fica com o foco: é a opção segura */}
        <CampusVoiceSecondaryBtn onClick={onCancel} autoFocus size="medium">
          {cancelLabel}
        </CampusVoiceSecondaryBtn>
        <CampusVoicePrimaryBtn onClick={onConfirm} size="medium">
          {confirmLabel}
        </CampusVoicePrimaryBtn>
      </DialogActions>
    </Dialog>
  );
}
