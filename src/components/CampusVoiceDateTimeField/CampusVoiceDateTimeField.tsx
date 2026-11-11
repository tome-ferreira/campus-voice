import { CampusVoiceTextField, type CampusVoiceTextFieldProps } from '../CampusVoiceTextField';

export type CampusVoiceDateTimeFieldProps = Omit<CampusVoiceTextFieldProps, 'type'>;

/**
 * Campo de data e hora (`datetime-local` nativo, sem `@mui/x-date-pickers`).
 * O valor está no formato "AAAA-MM-DDTHH:mm" (hora local): converter com `lib/dateTime`.
 * As regras (data no futuro, depois da abertura, ...) são validadas pela API.
 */
export function CampusVoiceDateTimeField({ slotProps, ...rest }: CampusVoiceDateTimeFieldProps) {
  return (
    <CampusVoiceTextField
      type="datetime-local"
      slotProps={{
        ...slotProps,
        // o input nativo mostra sempre "dd/mm/aaaa, --:--": a label fica sempre em cima
        inputLabel: { shrink: true, ...slotProps?.inputLabel },
        htmlInput: { step: 60, ...slotProps?.htmlInput },
      }}
      {...rest}
    />
  );
}
