'use client';

import Box from '@mui/material/Box';
import { useState, type ChangeEvent } from 'react';
import { CampusVoiceTextField, type CampusVoiceTextFieldProps } from '../CampusVoiceTextField';

export type CampusVoiceTextAreaProps = Omit<CampusVoiceTextFieldProps, 'multiline'> & {
  /** Número máximo de caracteres; mostra o contador `x/max`. */
  maxLength: number;
};

/** Campo multilinha com contador de caracteres. Funciona controlado (`value`) ou com `register`. */
export function CampusVoiceTextArea({
  maxLength,
  value,
  defaultValue,
  onChange,
  helperText,
  errorMessage,
  minRows = 6,
  slotProps,
  ...rest
}: CampusVoiceTextAreaProps) {
  const [uncontrolledLength, setUncontrolledLength] = useState(String(defaultValue ?? '').length);
  const length = value !== undefined ? String(value ?? '').length : uncontrolledLength;

  const handleChange = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setUncontrolledLength(event.target.value.length);
    onChange?.(event);
  };

  return (
    <CampusVoiceTextField
      multiline
      minRows={minRows}
      value={value}
      defaultValue={defaultValue}
      onChange={handleChange}
      error={Boolean(errorMessage) || length > maxLength}
      helperText={
        <Box component="span" sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
          <span>{errorMessage ?? helperText}</span>
          <Box component="span" aria-live="polite" sx={{ flexShrink: 0, fontVariantNumeric: 'tabular-nums' }}>
            {length}/{maxLength}
          </Box>
        </Box>
      }
      slotProps={{ ...slotProps, htmlInput: { maxLength } }}
      {...rest}
    />
  );
}
