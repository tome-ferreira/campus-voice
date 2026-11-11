'use client';

import Box, { type BoxProps } from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import InputAdornment from '@mui/material/InputAdornment';
import OutlinedInput from '@mui/material/OutlinedInput';
import ArrowUpwardRounded from '@mui/icons-material/ArrowUpwardRounded';
import { useId, useState, type FormEvent, type KeyboardEvent } from 'react';
import { COMMENT_MAX } from '@/lib/validation';
import { CampusVoiceIconBtn } from '../CampusVoiceIconBtn';
import { CampusVoiceTextLink } from '../CampusVoiceTextLink';

export type CampusVoiceCommentInputProps = Omit<BoxProps<'form'>, 'onSubmit' | 'component'> & {
  /** Envia o comentário. Se devolver uma Promise, o campo só é limpo quando ela resolve. */
  onSubmit: (body: string) => void | Promise<void>;
  placeholder?: string;
  /** Label acessível do campo. */
  label?: string;
  autoFocus?: boolean;
  /** Mostra "Cancelar" (usado nas respostas inline). */
  onCancel?: () => void;
  disabled?: boolean;
};

/** Campo "Adicionar um comentário..." com botão de enviar (seta para cima). Enter envia, Shift+Enter muda de linha. */
export function CampusVoiceCommentInput({
  onSubmit,
  placeholder = 'Adicionar um comentário...',
  label = 'Comentário',
  autoFocus = false,
  onCancel,
  disabled = false,
  sx,
  ...rest
}: CampusVoiceCommentInputProps) {
  const [body, setBody] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const inputId = useId();
  const canSubmit = body.trim().length > 0 && !submitting && !disabled;

  const submit = async () => {
    if (!canSubmit) return;
    setSubmitting(true);
    try {
      await onSubmit(body.trim());
      setBody('');
    } catch {
      // o erro é mostrado por quem chamou; o texto fica no campo para tentar de novo
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    void submit();
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      void submit();
    }
    if (event.key === 'Escape' && onCancel) onCancel();
  };

  return (
    <Box component="form" onSubmit={handleSubmit} sx={[{ display: 'flex', flexDirection: 'column', gap: 0.5 }, ...(Array.isArray(sx) ? sx : [sx])]} {...rest}>
      <Box component="label" htmlFor={inputId} sx={visuallyHidden}>
        {label}
      </Box>
      <OutlinedInput
        id={inputId}
        value={body}
        onChange={(event) => setBody(event.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        autoFocus={autoFocus}
        disabled={disabled}
        multiline
        maxRows={5}
        size="small"
        color="secondary"
        fullWidth
        sx={{ pr: 0.5, py: 0.5, borderRadius: '24px' }}
        slotProps={{ input: { maxLength: COMMENT_MAX } }}
        endAdornment={
          <InputAdornment position="end" sx={{ alignSelf: 'flex-end', height: 'auto', maxHeight: 'none' }}>
            <CampusVoiceIconBtn
              type="submit"
              aria-label="Enviar comentário"
              disabled={!canSubmit}
              sx={{
                bgcolor: 'primary.main',
                color: 'primary.contrastText',
                '&:hover': { bgcolor: 'primary.light' },
                '&.Mui-disabled': { bgcolor: 'neutral.100', color: 'text.disabled' },
              }}
            >
              {submitting ? <CircularProgress size={20} color="inherit" /> : <ArrowUpwardRounded />}
            </CampusVoiceIconBtn>
          </InputAdornment>
        }
      />
      {onCancel && (
        <Box sx={{ pl: 1.5 }}>
          <CampusVoiceTextLink onClick={onCancel} variant="body2" sx={{ minHeight: 44 }}>
            Cancelar
          </CampusVoiceTextLink>
        </Box>
      )}
    </Box>
  );
}

const visuallyHidden = {
  position: 'absolute',
  width: 1,
  height: 1,
  overflow: 'hidden',
  clip: 'rect(0 0 0 0)',
  whiteSpace: 'nowrap',
} as const;
