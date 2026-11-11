'use client';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { zodResolver } from '@hookform/resolvers/zod';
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
import { loginSchema, type LoginFormValues } from '@/lib/validation';
import { ServiceError, authService, getErrorMessage } from '@/services';

export default function LoginPage() {
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (values: LoginFormValues) => {
    setFormError(null);
    try {
      await authService.login(values);
      router.replace('/');
    } catch (error) {
      if (error instanceof ServiceError && error.code === 'EMAIL_NOT_CONFIRMED') {
        router.push('/confirmar-email');
        return;
      }
      setFormError(getErrorMessage(error));
    }
  };

  return (
    <CampusVoiceAuthLayout title="Login">
      <Stack component="form" spacing={2.5} noValidate onSubmit={handleSubmit(onSubmit)}>
        <CampusVoiceFormAlert message={formError} />
        <CampusVoiceFormAlert message={info} severity="info" onClose={() => setInfo(null)} />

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
          <Box>
            {/* TODO: recuperação de password — ainda não existe página nem mockup */}
            <CampusVoiceTextLink
              variant="body2"
              onClick={() => setInfo('A recuperação de password ainda não está disponível.')}
            >
              Esqueceste-te da password?
            </CampusVoiceTextLink>
          </Box>
        </Stack>

        <CampusVoicePrimaryBtn type="submit" fullWidth loading={isSubmitting}>
          Login
        </CampusVoicePrimaryBtn>
      </Stack>
    </CampusVoiceAuthLayout>
  );
}
