'use client';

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
import { ALLOWED_EMAIL_DOMAIN, registerSchema, type RegisterFormValues } from '@/lib/validation';
import { ServiceError, authService, getErrorMessage } from '@/services';

export default function RegisterPage() {
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { firstName: '', lastName: '', email: '', password: '', confirmPassword: '' },
  });

  const onSubmit = async ({ firstName, lastName, email, password }: RegisterFormValues) => {
    setFormError(null);
    try {
      await authService.register({ firstName, lastName, email, password });
      router.push('/confirmar-email');
    } catch (error) {
      if (error instanceof ServiceError && error.code === 'EMAIL_TAKEN') {
        setError('email', { message: error.message }, { shouldFocus: true });
        return;
      }
      setFormError(getErrorMessage(error));
    }
  };

  return (
    <CampusVoiceAuthLayout title="Criar conta">
      <Stack component="form" spacing={2.5} noValidate onSubmit={handleSubmit(onSubmit)}>
        <CampusVoiceFormAlert message={formError} />

        <CampusVoiceTextField label="Nome" autoComplete="given-name" {...register('firstName')} errorMessage={errors.firstName?.message} />
        <CampusVoiceTextField label="Apelido" autoComplete="family-name" {...register('lastName')} errorMessage={errors.lastName?.message} />
        <CampusVoiceTextField
          label="Email"
          type="email"
          autoComplete="email"
          inputMode="email"
          helperText={`Apenas emails com domínio ${ALLOWED_EMAIL_DOMAIN} são permitidos`}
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
