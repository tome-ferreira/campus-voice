'use client';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import {
  CampusVoiceDateTimeField,
  CampusVoiceFormAlert,
  CampusVoicePageHeader,
  CampusVoicePollOptionsEditor,
  CampusVoicePrimaryBtn,
  CampusVoiceTextArea,
  CampusVoiceTextField,
} from '@/components';
import { fromDateTimeLocalValue, toDateTimeLocalValue } from '@/lib/dateTime';
import { ROUTES } from '@/lib/routes';
import { POLL_DESCRIPTION_MAX, POLL_TITLE_MAX, newPollSchema, type NewPollFormValues } from '@/lib/validation';
import { getErrorMessage, pollsService } from '@/services';

/** Abertura: agora. Duas opções vazias para começar. */
const createDefaultValues = (): NewPollFormValues => ({
  title: '',
  description: '',
  openedAt: toDateTimeLocalValue(new Date()),
  closesAt: '',
  options: [{ label: '' }, { label: '' }],
});

export default function NewPollPage() {
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<NewPollFormValues>({
    resolver: zodResolver(newPollSchema),
    defaultValues: createDefaultValues(),
  });
  const openedAt = fromDateTimeLocalValue(useWatch({ control, name: 'openedAt' }));

  // O Next mantém as páginas visitadas escondidas (<Activity>): ao sair, o formulário volta ao início.
  useEffect(
    () => () => {
      reset(createDefaultValues());
      setFormError(null);
    },
    [reset],
  );

  const onSubmit = async (values: NewPollFormValues) => {
    setFormError(null);
    const opens = fromDateTimeLocalValue(values.openedAt);
    const closes = fromDateTimeLocalValue(values.closesAt);
    if (!opens || !closes) return; // já validado pelo schema
    try {
      const created = await pollsService.create({
        title: values.title,
        description: values.description,
        openedAt: opens,
        closesAt: closes,
        options: values.options.map((option) => option.label),
      });
      router.replace(ROUTES.admin.poll(created.id));
    } catch (error) {
      setFormError(getErrorMessage(error, 'Não foi possível criar a votação. Tenta novamente.'));
    }
  };

  return (
    <>
      <CampusVoicePageHeader backHref={ROUTES.admin.polls} title="Nova votação" />

      <Stack component="form" spacing={3} noValidate onSubmit={handleSubmit(onSubmit)} sx={{ maxWidth: { md: 560 } }}>
        <CampusVoiceFormAlert message={formError} />

        <CampusVoiceTextField
          label="Título"
          placeholder="Ex.: Horário da biblioteca"
          slotProps={{ htmlInput: { maxLength: POLL_TITLE_MAX } }}
          {...register('title')}
          errorMessage={errors.title?.message}
        />

        <CampusVoiceTextArea
          label="Descrição"
          placeholder="Explica à comunidade o que está a ser decidido..."
          maxLength={POLL_DESCRIPTION_MAX}
          minRows={4}
          {...register('description')}
          errorMessage={errors.description?.message}
        />

        <Box sx={{ display: 'grid', gap: 2.5, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' } }}>
          <CampusVoiceDateTimeField
            label="Data de abertura"
            {...register('openedAt')}
            errorMessage={errors.openedAt?.message}
          />
          <CampusVoiceDateTimeField
            label="Data de fecho"
            required
            minDateTime={openedAt ? new Date(openedAt) : undefined}
            {...register('closesAt')}
            errorMessage={errors.closesAt?.message}
          />
        </Box>

        <CampusVoicePollOptionsEditor control={control} register={register} disabled={isSubmitting} />

        <CampusVoicePrimaryBtn type="submit" fullWidth loading={isSubmitting}>
          Criar votação
        </CampusVoicePrimaryBtn>
      </Stack>
    </>
  );
}
