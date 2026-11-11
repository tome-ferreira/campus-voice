import TextField, { type TextFieldProps } from '@mui/material/TextField';
import type { Ref } from 'react';

export type CampusVoiceTextFieldProps = Omit<TextFieldProps, 'ref'> & {
  /**
   * Ref para o `<input>`. Permite usar diretamente `{...register('campo')}` do react-hook-form
   * (o `ref` do register vai para o input, para o foco automático em caso de erro).
   */
  ref?: Ref<HTMLInputElement>;
  /** Mensagem de erro: ativa o estado de erro e substitui o `helperText`. */
  errorMessage?: string;
};

/** Campo de texto com label visível, helper text e estado de erro. */
export function CampusVoiceTextField({
  ref,
  errorMessage,
  helperText,
  error,
  placeholder,
  slotProps,
  ...rest
}: CampusVoiceTextFieldProps) {
  return (
    <TextField
      inputRef={ref}
      error={Boolean(errorMessage) || error}
      helperText={errorMessage ?? helperText}
      placeholder={placeholder}
      slotProps={{
        ...slotProps,
        // com placeholder a label fica sempre em cima, para o placeholder se ver
        inputLabel: placeholder ? { shrink: true, ...slotProps?.inputLabel } : slotProps?.inputLabel,
      }}
      {...rest}
    />
  );
}
