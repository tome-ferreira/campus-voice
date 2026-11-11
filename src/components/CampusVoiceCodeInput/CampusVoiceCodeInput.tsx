'use client';

import Box, { type BoxProps } from '@mui/material/Box';
import FormHelperText from '@mui/material/FormHelperText';
import InputBase from '@mui/material/InputBase';
import Typography from '@mui/material/Typography';
import { useId, useRef, useState, type ClipboardEvent, type KeyboardEvent } from 'react';
import { CODE_LENGTH } from '@/lib/validation';

export type CampusVoiceCodeInputProps = Omit<BoxProps, 'onChange'> & {
  length?: number;
  /** Chamado sempre que o código muda (pode estar incompleto). */
  onChange?: (code: string) => void;
  /** Chamado quando todas as caixas estão preenchidas. */
  onComplete?: (code: string) => void;
  /** Label visível por cima das caixas. */
  label?: string;
  errorMessage?: string;
  disabled?: boolean;
  autoFocus?: boolean;
};

/** Código de N dígitos em caixas separadas, com avanço/recuo automático e suporte a colar o código inteiro. */
export function CampusVoiceCodeInput({
  length = CODE_LENGTH,
  onChange,
  onComplete,
  label = 'Código de confirmação',
  errorMessage,
  disabled = false,
  autoFocus = false,
  sx,
  ...rest
}: CampusVoiceCodeInputProps) {
  const [digits, setDigits] = useState<string[]>(() => Array(length).fill(''));
  const inputsRef = useRef<Array<HTMLInputElement | null>>([]);
  const labelId = useId();
  const errorId = useId();

  const focusBox = (index: number) => {
    const input = inputsRef.current[Math.max(0, Math.min(length - 1, index))];
    input?.focus();
    input?.select();
  };

  const update = (next: string[]) => {
    setDigits(next);
    const code = next.join('');
    onChange?.(code);
    if (next.every(Boolean)) onComplete?.(code);
  };

  /** Escreve `text` (só dígitos) a partir da caixa `start`. */
  const fillFrom = (start: number, text: string) => {
    const chars = text.replace(/\D/g, '').slice(0, length - start).split('');
    if (!chars.length) return;
    const next = [...digits];
    chars.forEach((char, i) => {
      next[start + i] = char;
    });
    update(next);
    focusBox(start + chars.length);
  };

  const handleKeyDown = (index: number) => (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Backspace') {
      event.preventDefault();
      const next = [...digits];
      if (digits[index]) {
        next[index] = '';
        update(next);
      } else if (index > 0) {
        next[index - 1] = '';
        update(next);
        focusBox(index - 1);
      }
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      focusBox(index - 1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      focusBox(index + 1);
    }
  };

  const handlePaste = (index: number) => (event: ClipboardEvent<HTMLInputElement>) => {
    event.preventDefault();
    fillFrom(index, event.clipboardData.getData('text'));
  };

  return (
    <Box sx={sx} {...rest}>
      <Typography id={labelId} variant="subtitle2" component="p" sx={{ mb: 1, textAlign: 'center' }}>
        {label}
      </Typography>
      <Box
        role="group"
        aria-labelledby={labelId}
        aria-describedby={errorMessage ? errorId : undefined}
        sx={{ display: 'flex', justifyContent: 'center', gap: { xs: 1, sm: 1.5 } }}
      >
        {digits.map((digit, index) => (
          <InputBase
            key={index}
            inputRef={(el: HTMLInputElement | null) => {
              inputsRef.current[index] = el;
            }}
            value={digit}
            disabled={disabled}
            autoFocus={autoFocus && index === 0}
            onChange={(event) => {
              const raw = event.target.value.replace(/\D/g, '');
              if (!raw) return;
              // caixa já preenchida e cursor sem seleção: fica só o dígito novo
              const text = digit && raw.length === 2 ? raw.replace(digit, '') || digit : raw;
              fillFrom(index, text);
            }}
            onKeyDown={handleKeyDown(index)}
            onPaste={handlePaste(index)}
            onFocus={(event) => event.target.select()}
            error={Boolean(errorMessage)}
            slotProps={{
              input: {
                inputMode: 'numeric',
                pattern: '[0-9]*',
                autoComplete: index === 0 ? 'one-time-code' : 'off',
                'aria-label': `Dígito ${index + 1} de ${length}`,
                'aria-invalid': Boolean(errorMessage),
              },
            }}
            sx={{
              width: { xs: 44, sm: 52 },
              height: 56,
              borderRadius: '12px',
              border: 1.5,
              borderColor: errorMessage ? 'error.main' : digit ? 'ink.400' : 'divider',
              bgcolor: 'background.paper',
              fontSize: '1.5rem',
              fontWeight: 600,
              '&.Mui-focused': { borderColor: 'secondary.main', boxShadow: (theme) => `0 0 0 3px ${theme.palette.primary.light}` },
              '& input': { textAlign: 'center', p: 0, height: '100%' },
            }}
          />
        ))}
      </Box>
      {errorMessage && (
        <FormHelperText id={errorId} error sx={{ textAlign: 'center', mt: 1 }}>
          {errorMessage}
        </FormHelperText>
      )}
    </Box>
  );
}
