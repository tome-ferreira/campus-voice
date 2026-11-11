'use client';

import Box from '@mui/material/Box';
import FormHelperText from '@mui/material/FormHelperText';
import Stack, { type StackProps } from '@mui/material/Stack';
import AddRounded from '@mui/icons-material/AddRounded';
import CloseRounded from '@mui/icons-material/CloseRounded';
import { useFieldArray, useFormState, type Control, type UseFormRegister } from 'react-hook-form';
import { CampusVoiceIconBtn } from '../CampusVoiceIconBtn';
import { CampusVoiceSecondaryBtn } from '../CampusVoiceSecondaryBtn';
import { CampusVoiceSectionTitle } from '../CampusVoiceSectionTitle';
import { CampusVoiceTextField } from '../CampusVoiceTextField';

/** Valores do formulário "Nova votação" (as regras são validadas pela API). */
export interface NewPollFormValues {
  title: string;
  description: string;
  /** "AAAA-MM-DDTHH:mm" (hora local) */
  openedAt: string;
  closesAt: string;
  options: Array<{ label: string }>;
}

export type CampusVoicePollOptionsEditorProps = Omit<StackProps, 'children'> & {
  /** `control` e `register` do `useForm<NewPollFormValues>` da página. */
  control: Control<NewPollFormValues>;
  register: UseFormRegister<NewPollFormValues>;
  disabled?: boolean;
};

/**
 * Lista dinâmica das opções de uma votação (campo `options` do formulário): adicionar e remover.
 * As regras (quantas, sem vazias nem repetidas) são validadas pela API; os erros aparecem em cada campo.
 */
export function CampusVoicePollOptionsEditor({ control, register, disabled = false, ...rest }: CampusVoicePollOptionsEditorProps) {
  const { fields, append, remove } = useFieldArray({ control, name: 'options' });
  const { errors } = useFormState({ control, name: 'options' });
  const listError = errors.options?.message ?? errors.options?.root?.message;
  const canRemove = fields.length > 1 && !disabled;
  const canAdd = !disabled;

  return (
    <Stack component="fieldset" spacing={2} sx={{ border: 0, p: 0, m: 0, minWidth: 0 }} {...rest}>
      <Box component="legend" sx={{ p: 0, mb: 2, width: '100%' }}>
        <CampusVoiceSectionTitle component="span" sx={{ display: 'block' }}>
          Opções
        </CampusVoiceSectionTitle>
      </Box>

      {fields.map((field, index) => (
        <Box key={field.id} sx={{ display: 'flex', alignItems: 'flex-start', gap: 0.5 }}>
          <CampusVoiceTextField
            label={`Opção ${index + 1}`}
            disabled={disabled}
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
