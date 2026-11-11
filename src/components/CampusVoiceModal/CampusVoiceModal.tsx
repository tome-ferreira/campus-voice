'use client';

import Dialog, { type DialogProps } from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import { useId, type ReactNode } from 'react';
import { CampusVoiceDangerBtn } from '../CampusVoiceDangerBtn';
import { CampusVoicePrimaryBtn } from '../CampusVoicePrimaryBtn';
import { CampusVoiceSecondaryBtn } from '../CampusVoiceSecondaryBtn';

export type CampusVoiceModalProps = Omit<DialogProps, 'title' | 'onClose' | 'children'> & {
  open: boolean;
  title: ReactNode;
  /** Texto (fica num `DialogContentText`) ou conteúdo livre, ex.: um campo de data. */
  children?: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  /** Cancelar, Esc ou clique fora. Ignorado enquanto `loading`. */
  onClose: () => void;
  /** `danger`: o botão de confirmar fica vermelho. */
  variant?: 'default' | 'danger';
  /** Mostra um spinner no confirmar e impede fechar. */
  loading?: boolean;
  confirmDisabled?: boolean;
};

/** Modal genérico de confirmação. Todas as confirmações da app usam este componente. */
export function CampusVoiceModal({
  open,
  title,
  children,
  confirmLabel = 'Confirmar',
  cancelLabel = 'Cancelar',
  onConfirm,
  onClose,
  variant = 'default',
  loading = false,
  confirmDisabled = false,
  ...rest
}: CampusVoiceModalProps) {
  const id = useId();
  const titleId = `${id}-title`;
  const contentId = `${id}-content`;
  const ConfirmBtn = variant === 'danger' ? CampusVoiceDangerBtn : CampusVoicePrimaryBtn;
  const close = () => {
    if (!loading) onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={close}
      aria-labelledby={titleId}
      aria-describedby={children ? contentId : undefined}
      fullWidth
      maxWidth="xs"
      {...rest}
    >
      <DialogTitle id={titleId}>{title}</DialogTitle>
      {children && (
        <DialogContent id={contentId}>
          {typeof children === 'string' ? <DialogContentText>{children}</DialogContentText> : children}
        </DialogContent>
      )}
      <DialogActions sx={{ px: 3, pb: 3, gap: 1, flexWrap: 'wrap', '& > :not(style) ~ :not(style)': { ml: 0 } }}>
        {/* o cancelar fica com o foco: é a opção segura */}
        <CampusVoiceSecondaryBtn onClick={close} autoFocus size="medium" disabled={loading}>
          {cancelLabel}
        </CampusVoiceSecondaryBtn>
        <ConfirmBtn
          onClick={onConfirm}
          size="medium"
          loading={loading}
          disabled={confirmDisabled}
          {...(variant === 'danger' && { variant: 'contained' as const })}
        >
          {confirmLabel}
        </ConfirmBtn>
      </DialogActions>
    </Dialog>
  );
}
