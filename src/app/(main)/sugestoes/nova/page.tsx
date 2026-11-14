'use client';

import Alert from '@mui/material/Alert';
import Stack from '@mui/material/Stack';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import {
  CampusVoiceFormAlert,
  CampusVoicePageHeader,
  CampusVoicePrimaryBtn,
  CampusVoiceTextArea,
  CampusVoiceTextField,
} from '@/components';
import { apiAlert, applyApiFieldErrors, type FormAlertState } from '@/lib/formErrors';
import { ROUTES } from '@/lib/routes';
import { suggestionsService } from '@/services';
import type { NewSuggestionInput } from '@/types';

export default function NewSuggestionPage() {
  const router = useRouter();
  const [formAlert, setFormAlert] = useState<FormAlertState | null>(null);
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<NewSuggestionInput>({ defaultValues: { title: '', body: '' } });
  const title = useWatch({ control, name: 'title' });

  const onSubmit = async (values: NewSuggestionInput) => {
    setFormAlert(null);
    try {
      const created = await suggestionsService.create(values);
      router.replace(ROUTES.user.suggestion(created.id));
    } catch (error) {
      if (applyApiFieldErrors(error, setError)) return;
      setFormAlert(apiAlert(error, 'Não foi possível publicar a sugestão. Tenta novamente.'));
    }
  };

  return (
    <>
      <CampusVoicePageHeader showBack title="Nova sugestão" />

      <Stack component="form" spacing={3} noValidate onSubmit={handleSubmit(onSubmit)}>
        <CampusVoiceFormAlert message={formAlert?.message} severity={formAlert?.severity} />

        <CampusVoiceTextField
          label="Título"
          placeholder="Ex.: Wi-Fi na biblioteca"
          {...register('title')}
          errorMessage={errors.title?.message}
        />

        <CampusVoiceTextArea
          label="Descrição"
          placeholder="Descreve a tua sugestão e porque é importante para a comunidade..."
          {...register('body')}
          errorMessage={errors.body?.message}
        />

        <Alert severity="info" variant="outlined" sx={{ bgcolor: 'background.paper' }}>
          A tua sugestão ficará visível para toda a comunidade da ESTG e poderá ser votada e comentada.
        </Alert>

        <CampusVoicePrimaryBtn type="submit" fullWidth loading={isSubmitting} disabled={!title.trim()}>
          Publicar sugestão
        </CampusVoicePrimaryBtn>
      </Stack>
    </>
  );
}
