'use client';

import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import {
  CampusVoiceAuthLayout,
  CampusVoiceFormAlert,
  CampusVoicePasswordField,
  CampusVoicePrimaryBtn,
  CampusVoiceTextField,
  CampusVoiceTextLink,
} from '@/components';
import { LOGIN_MESSAGE_STORAGE_KEY } from '@/lib/authOptions';
import { apiAlert, applyApiFieldErrors, type FormAlertState } from '@/lib/formErrors';
import { authService } from '@/services';
import type { RegisterInput } from '@/types';

export default function RegisterPage() {
  const router = useRouter();
  const [formAlert, setFormAlert] = useState<FormAlertState | null>(null);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterInput>({
    defaultValues: { firstName: '', lastName: '', email: '', password: '', confirmPassword: '' },
  });

  const onSubmit = async (values: RegisterInput) => {
    setFormAlert(null);
    try {
      sessionStorage.setItem('user_email', values.email.trim().toLowerCase());
      const { message, requiresEmailConfirmation } = await authService.register(values);
      if (requiresEmailConfirmation !== false) {
        router.replace('/confirmar-email');
        return;
      }
      // Conta já confirmada (servidor sem envio de emails): o login mostra a mensagem da API
      sessionStorage.setItem(LOGIN_MESSAGE_STORAGE_KEY, message);
      router.replace('/login');
    } catch (error) {
      if (applyApiFieldErrors(error, setError)) return;
      setFormAlert(apiAlert(error, 'Não foi possível criar a conta. Tenta novamente.'));
    }
  };

  return (
    <CampusVoiceAuthLayout title="Criar conta">
      <Stack component="form" spacing={2.5} noValidate onSubmit={handleSubmit(onSubmit)}>
        <CampusVoiceFormAlert message={formAlert?.message} severity={formAlert?.severity} />

        <CampusVoiceTextField label="Nome" autoComplete="given-name" {...register('firstName')} errorMessage={errors.firstName?.message} />
        <CampusVoiceTextField label="Apelido" autoComplete="family-name" {...register('lastName')} errorMessage={errors.lastName?.message} />
        <CampusVoiceTextField
          label="Email"
          type="email"
          autoComplete="email"
          inputMode="email"
          helperText="Usa o teu email institucional"
          {...register('email')}
          errorMessage={errors.email?.message}
        />
        <CampusVoicePasswordField
          label="Password"
          autoComplete="new-password"
          {...register('password')}
          errorMessage={errors.password?.message}
        />
        <CampusVoicePasswordField
          label="Confirmar password"
          autoComplete="new-password"
          {...register('confirmPassword')}
          errorMessage={errors.confirmPassword?.message}
        />

        <Typography variant="body2" sx={{ textAlign: 'center' }}>
          Já tens conta? <CampusVoiceTextLink href="/login">Faz login aqui</CampusVoiceTextLink>
        </Typography>

        <CampusVoicePrimaryBtn type="submit" fullWidth loading={isSubmitting}>
          Criar conta
        </CampusVoicePrimaryBtn>
      </Stack>
    </CampusVoiceAuthLayout>
  );
}
