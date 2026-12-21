'use client';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import {
  CampusVoiceAuthLayout,
  CampusVoiceFormAlert,
  CampusVoicePrimaryBtn,
  CampusVoiceTextField,
  CampusVoiceTextLink,
} from '@/components';
import { useRequireAuthOption } from '@/lib/authOptions';
import { apiAlert, applyApiFieldErrors, type FormAlertState } from '@/lib/formErrors';
import { PASSWORD_RESET_STORAGE_KEYS } from '@/lib/passwordResetSession';
import { authService } from '@/services';

interface RequestPasswordResetValues {
  email: string;
}

const columnSx = { flexGrow: 1, display: 'flex', flexDirection: 'column', gap: 2.5 } as const;

export default function PasswordResetPage() {
  const router = useRouter();
  const [formAlert, setFormAlert] = useState<FormAlertState | null>(null);
  useRequireAuthOption('canRecoverPassword');
  const {
    register,
    handleSubmit,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RequestPasswordResetValues>({ defaultValues: { email: '' } });

  useEffect(() => {
    const savedEmail = sessionStorage.getItem(PASSWORD_RESET_STORAGE_KEYS.email);
    if (savedEmail) setValue('email', savedEmail);
  }, [setValue]);

  const onSubmit = async ({ email }: RequestPasswordResetValues) => {
    setFormAlert(null);
    const normalizedEmail = email.trim().toLowerCase();

    try {
      const response = await authService.requestPasswordReset(normalizedEmail);
      sessionStorage.setItem(PASSWORD_RESET_STORAGE_KEYS.email, normalizedEmail);
      sessionStorage.setItem(PASSWORD_RESET_STORAGE_KEYS.message, response.message);
      sessionStorage.removeItem(PASSWORD_RESET_STORAGE_KEYS.code);
      router.push('/recuperar-password/codigo');
    } catch (error) {
      if (applyApiFieldErrors(error, setError)) return;
      setFormAlert(apiAlert(error, 'Não foi possível enviar o pedido. Tenta novamente.'));
    }
  };

  return (
    <CampusVoiceAuthLayout
      title="Recuperar password"
      description="Indica o email da tua conta e enviamos-te um código para recuperares a password."
    >
      <Box component="form" noValidate onSubmit={handleSubmit(onSubmit)} sx={columnSx}>
        <CampusVoiceFormAlert message={formAlert?.message} severity={formAlert?.severity} />

        <CampusVoiceTextField
          label="Email"
          type="email"
          autoComplete="email"
          inputMode="email"
          helperText="Usa o teu email institucional"
          {...register('email')}
          errorMessage={errors.email?.message}
        />

        <Typography variant="body2" sx={{ textAlign: 'center' }}>
          Lembraste-te? <CampusVoiceTextLink href="/login">Faz login aqui</CampusVoiceTextLink>
        </Typography>

        <CampusVoicePrimaryBtn type="submit" fullWidth loading={isSubmitting} sx={{ mt: 'auto' }}>
          Enviar código
        </CampusVoicePrimaryBtn>
      </Box>
    </CampusVoiceAuthLayout>
  );
}
