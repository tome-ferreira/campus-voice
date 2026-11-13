import { toDateTimeLocalValue } from '@/lib/dateTime';
import { CampusVoiceTextField, type CampusVoiceTextFieldProps } from '../CampusVoiceTextField';

export type CampusVoiceDateTimeFieldProps = Omit<CampusVoiceTextFieldProps, 'type'> & {
  /** Data/hora mínima aceite pelo seletor do browser. A validação a sério é feita com zod / pelo service. */
  minDateTime?: Date;
};

/**
 * Campo de data e hora (`datetime-local` nativo, sem `@mui/x-date-pickers`).
 * O valor está no formato "AAAA-MM-DDTHH:mm" (hora local): converter com `lib/dateTime`.
 * Funciona controlado (`value`) ou com `{...register('campo')}`.
 */
export function CampusVoiceDateTimeField({ minDateTime, slotProps, ...rest }: CampusVoiceDateTimeFieldProps) {
  return (
    <CampusVoiceTextField
      type="datetime-local"
      slotProps={{
        ...slotProps,
        // o input nativo mostra sempre "dd/mm/aaaa, --:--": a label fica sempre em cima
        inputLabel: { shrink: true, ...slotProps?.inputLabel },
        htmlInput: { min: minDateTime ? toDateTimeLocalValue(minDateTime) : undefined, step: 60, ...slotProps?.htmlInput },
      }}
      {...rest}
    />
  );
}
