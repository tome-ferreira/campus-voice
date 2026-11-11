'use client';

import Alert from '@mui/material/Alert';
import Stack from '@mui/material/Stack';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import {
  CampusVoiceFormAlert,
  CampusVoicePageHeader,
  CampusVoicePrimaryBtn,
  CampusVoiceTextArea,
  CampusVoiceTextField,
} from '@/components';
import { SUGGESTION_BODY_MAX, newSuggestionSchema, type NewSuggestionFormValues } from '@/lib/validation';
import { getErrorMessage, suggestionsService } from '@/services';

export default function NewSuggestionPage() {
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<NewSuggestionFormValues>({
    resolver: zodResolver(newSuggestionSchema),
    defaultValues: { title: '', body: '' },
  });

  const onSubmit = async (values: NewSuggestionFormValues) => {
    setFormError(null);
    try {
      const created = await suggestionsService.create(values);
      router.replace(`/sugestoes/${created.id}`);
    } catch (error) {
      setFormError(getErrorMessage(error, 'Não foi possível publicar a sugestão. Tenta novamente.'));
    }
  };

  return (
    <>
      <CampusVoicePageHeader showBack title="Nova sugestão" />

      <Stack component="form" spacing={3} noValidate onSubmit={handleSubmit(onSubmit)}>
        <CampusVoiceFormAlert message={formError} />

        <CampusVoiceTextField
          label="Título"
          placeholder="Ex.: Wi-Fi na biblioteca"
          {...register('title')}
          errorMessage={errors.title?.message}
        />

        <CampusVoiceTextArea
          label="Descrição"
          placeholder="Descreve a tua sugestão e porque é importante para a comunidade..."
          maxLength={SUGGESTION_BODY_MAX}
          {...register('body')}
          errorMessage={errors.body?.message}
        />

        <Alert severity="info" variant="outlined" sx={{ bgcolor: 'background.paper' }}>
          A tua sugestão ficará visível para toda a comunidade da ESTG e poderá ser votada e comentada.
        </Alert>

        <CampusVoicePrimaryBtn type="submit" fullWidth loading={isSubmitting}>
          Publicar sugestão
        </CampusVoicePrimaryBtn>
      </Stack>
    </>
  );
}
