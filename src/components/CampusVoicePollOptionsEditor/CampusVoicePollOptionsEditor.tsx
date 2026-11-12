'use client';

import Box from '@mui/material/Box';
import FormHelperText from '@mui/material/FormHelperText';
import Stack, { type StackProps } from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import AddRounded from '@mui/icons-material/AddRounded';
import CloseRounded from '@mui/icons-material/CloseRounded';
import { useFieldArray, useFormState, type Control, type UseFormRegister } from 'react-hook-form';
import { POLL_OPTIONS_MAX, POLL_OPTIONS_MIN, POLL_OPTION_MAX, type NewPollFormValues } from '@/lib/validation';
import { CampusVoiceIconBtn } from '../CampusVoiceIconBtn';
import { CampusVoiceSecondaryBtn } from '../CampusVoiceSecondaryBtn';
import { CampusVoiceSectionTitle } from '../CampusVoiceSectionTitle';
import { CampusVoiceTextField } from '../CampusVoiceTextField';

export type CampusVoicePollOptionsEditorProps = Omit<StackProps, 'children'> & {
  /** `control` e `register` do `useForm<NewPollFormValues>` da página. */
  control: Control<NewPollFormValues>;
  register: UseFormRegister<NewPollFormValues>;
  disabled?: boolean;
};

/**
 * Lista dinâmica das opções de uma votação (campo `options` do formulário): adicionar e remover,
 * entre 2 e 10. As regras (sem vazias nem repetidas) estão no `newPollSchema`.
 */
export function CampusVoicePollOptionsEditor({ control, register, disabled = false, ...rest }: CampusVoicePollOptionsEditorProps) {
  const { fields, append, remove } = useFieldArray({ control, name: 'options' });
  const { errors } = useFormState({ control, name: 'options' });
  const listError = errors.options?.message ?? errors.options?.root?.message;
  const canRemove = fields.length > POLL_OPTIONS_MIN && !disabled;
  const canAdd = fields.length < POLL_OPTIONS_MAX && !disabled;

  return (
    <Stack component="fieldset" spacing={2} sx={{ border: 0, p: 0, m: 0, minWidth: 0 }} {...rest}>
      <Box component="legend" sx={{ p: 0, mb: 2, width: '100%' }}>
        <CampusVoiceSectionTitle component="span" sx={{ display: 'block' }}>
          Opções
        </CampusVoiceSectionTitle>
        <Typography variant="body2" color="text.secondary">
          Entre {POLL_OPTIONS_MIN} e {POLL_OPTIONS_MAX} opções, sem repetições.
        </Typography>
      </Box>

      {fields.map((field, index) => (
        <Box key={field.id} sx={{ display: 'flex', alignItems: 'flex-start', gap: 0.5 }}>
          <CampusVoiceTextField
            label={`Opção ${index + 1}`}
            disabled={disabled}
            slotProps={{ htmlInput: { maxLength: POLL_OPTION_MAX } }}
            {...register(`options.${index}.label`)}
            errorMessage={errors.options?.[index]?.label?.message}
          />
          <CampusVoiceIconBtn
            aria-label={`Remover opção ${index + 1}`}
            onClick={() => remove(index)}
            disabled={!canRemove}
            sx={{ mt: 0.75 }}
          >
            <CloseRounded />
          </CampusVoiceIconBtn>
        </Box>
      ))}

      {listError && <FormHelperText error>{listError}</FormHelperText>}

      <CampusVoiceSecondaryBtn
        startIcon={<AddRounded />}
        onClick={() => append({ label: '' }, { shouldFocus: true })}
        disabled={!canAdd}
        sx={{ alignSelf: 'flex-start' }}
      >
        Adicionar opção
      </CampusVoiceSecondaryBtn>
    </Stack>
  );
}
