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
import { LOGIN_MESSAGE_STORAGE_KEY, useAuthOptions, useLoginMessage } from '@/lib/authOptions';
import { apiAlert, applyApiFieldErrors, type FormAlertState } from '@/lib/formErrors';
import { homeHrefForRole } from '@/lib/routes';
import { ApiError, authService } from '@/services';
import type { LoginInput } from '@/types';

export default function LoginPage() {
  const router = useRouter();
  const [formError, setFormError] = useState<FormAlertState | null>(null);
  const loginMessage = useLoginMessage();
  const authOptions = useAuthOptions();
  const formAlert: FormAlertState | null = formError ?? (loginMessage ? { message: loginMessage, severity: 'info' } : null);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({ defaultValues: { email: '', password: '' } });

  const onSubmit = async (values: LoginInput) => {
    setFormError(null);
    sessionStorage.removeItem(LOGIN_MESSAGE_STORAGE_KEY);
    try {
      sessionStorage.setItem('user_email', values.email.trim().toLowerCase());
      const user = await authService.login(values);
      router.replace(homeHrefForRole(user.role));
    } catch (error) {
      if (
        error instanceof ApiError &&
        error.message === 'Conta não confirmada, tens de confirmar o teu email.'
      ) { 
          router.replace('/confirmar-email');
          return;
        }
      if (applyApiFieldErrors(error, setError)) return;
      setFormError(apiAlert(error, 'Não foi possível iniciar sessão. Tenta novamente.'));
    }
  };

  return (
    <CampusVoiceAuthLayout title="Login">
      <Stack component="form" spacing={2.5} noValidate onSubmit={handleSubmit(onSubmit)}>
        <CampusVoiceFormAlert message={formAlert?.message} severity={formAlert?.severity} />

        <CampusVoiceTextField
          label="Email"
          type="email"
          autoComplete="email"
          inputMode="email"
          {...register('email')}
          errorMessage={errors.email?.message}
        />
        <CampusVoicePasswordField label="Password" {...register('password')} errorMessage={errors.password?.message} />

        <Stack spacing={1} sx={{ alignItems: 'center' }}>
          <Typography variant="body2">
            Não tens conta? <CampusVoiceTextLink href="/registar">Regista-te aqui</CampusVoiceTextLink>
          </Typography>
          {authOptions?.canRecoverPassword && (
            <CampusVoiceTextLink variant="body2" href="/recuperar-password">
              Esqueceste-te da password?
            </CampusVoiceTextLink>
          )}
        </Stack>

        <CampusVoicePrimaryBtn type="submit" fullWidth loading={isSubmitting}>
          Login
        </CampusVoicePrimaryBtn>
      </Stack>
    </CampusVoiceAuthLayout>
  );
}
