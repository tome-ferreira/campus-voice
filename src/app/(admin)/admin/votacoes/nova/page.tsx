'use client';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import {
  CampusVoiceDateTimeField,
  CampusVoiceFormAlert,
  CampusVoicePageHeader,
  CampusVoicePollOptionsEditor,
  CampusVoicePrimaryBtn,
  CampusVoiceTextArea,
  CampusVoiceTextField,
  type NewPollFormValues,
} from '@/components';
import { fromDateTimeLocalValue, toDateTimeLocalValue } from '@/lib/dateTime';
import { apiAlert, applyApiFieldErrors, type FormAlertState } from '@/lib/formErrors';
import { ROUTES } from '@/lib/routes';
import { pollsService } from '@/services';

/** Abertura: agora. Duas opções vazias para começar. */
const createDefaultValues = (): NewPollFormValues => ({
  title: '',
  description: '',
  openedAt: toDateTimeLocalValue(new Date()),
  closesAt: '',
  options: [{ label: '' }, { label: '' }],
});

/** Os erros das opções vêm da API como `options.<i>`; no formulário o campo é `options.<i>.label`. */
const toFieldName = (key: string) => (/^options\.\d+$/.test(key) ? `${key}.label` : key);

export default function NewPollPage() {
  const router = useRouter();
  const [formAlert, setFormAlert] = useState<FormAlertState | null>(null);
  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<NewPollFormValues>({ defaultValues: createDefaultValues() });

  // O Next mantém as páginas visitadas escondidas (<Activity>): ao sair, o formulário volta ao início.
  useEffect(
    () => () => {
      reset(createDefaultValues());
      setFormAlert(null);
    },
    [reset],
  );

  const onSubmit = async (values: NewPollFormValues) => {
    setFormAlert(null);
    try {
      const created = await pollsService.create({
        title: values.title,
        description: values.description,
        openedAt: fromDateTimeLocalValue(values.openedAt),
        closesAt: fromDateTimeLocalValue(values.closesAt),
        options: values.options.map((option) => option.label),
      });
      router.replace(ROUTES.admin.poll(created.id));
    } catch (error) {
      if (applyApiFieldErrors(error, setError, toFieldName)) return;
      setFormAlert(apiAlert(error, 'Não foi possível criar a votação. Tenta novamente.'));
    }
  };

  return (
    <>
      <CampusVoicePageHeader backHref={ROUTES.admin.polls} title="Nova votação" />

      <Stack component="form" spacing={3} noValidate onSubmit={handleSubmit(onSubmit)} sx={{ maxWidth: { md: 560 } }}>
        <CampusVoiceFormAlert message={formAlert?.message} severity={formAlert?.severity} />

        <CampusVoiceTextField
          label="Título"
          placeholder="Ex.: Horário da biblioteca"
          {...register('title')}
          errorMessage={errors.title?.message}
        />

        <CampusVoiceTextArea
          label="Descrição"
          placeholder="Explica à comunidade o que está a ser decidido..."
          minRows={4}
          {...register('description')}
          errorMessage={errors.description?.message}
        />

        <Box sx={{ display: 'grid', gap: 2.5, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' } }}>
          <CampusVoiceDateTimeField label="Data de abertura" {...register('openedAt')} errorMessage={errors.openedAt?.message} />
          <CampusVoiceDateTimeField label="Data de fecho" required {...register('closesAt')} errorMessage={errors.closesAt?.message} />
        </Box>

        <CampusVoicePollOptionsEditor control={control} register={register} disabled={isSubmitting} />

        <CampusVoicePrimaryBtn type="submit" fullWidth loading={isSubmitting}>
          Criar votação
        </CampusVoicePrimaryBtn>
      </Stack>
    </>
  );
}
