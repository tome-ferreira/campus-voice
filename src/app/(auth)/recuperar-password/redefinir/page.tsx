'use client';

import Stack from '@mui/material/Stack';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import {
  CampusVoiceAuthLayout,
  CampusVoiceFormAlert,
  CampusVoicePasswordField,
  CampusVoicePrimaryBtn,
  CampusVoiceTextLink,
} from '@/components';
import { apiAlert, applyApiFieldErrors, type FormAlertState } from '@/lib/formErrors';
import {
  PASSWORD_RESET_STORAGE_KEYS,
  clearPasswordResetSession,
} from '@/lib/passwordResetSession';
import { ApiError, authService } from '@/services';

interface NewPasswordValues {
  newPassword: string;
  confirmNewPassword: string;
}

const columnSx = { flexGrow: 1, display: 'flex', flexDirection: 'column', gap: 2.5 } as const;

export default function ResetPasswordPage() {
  const { bfcacheId } = useRouter();
  return <ResetPasswordForm key={bfcacheId} />;
}

function ResetPasswordForm() {
  const router = useRouter();
  const [resetDetails, setResetDetails] = useState<{ email: string; code: string } | null>(null);
  const [formAlert, setFormAlert] = useState<FormAlertState | null>(null);
  const [requiresCodeVerification, setRequiresCodeVerification] = useState(false);
  const [complete, setComplete] = useState(false);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<NewPasswordValues>({
    defaultValues: { newPassword: '', confirmNewPassword: '' },
  });

  useEffect(() => {
    const email = sessionStorage.getItem(PASSWORD_RESET_STORAGE_KEYS.email);
    const code = sessionStorage.getItem(PASSWORD_RESET_STORAGE_KEYS.code);

    if (!email) {
      router.replace('/recuperar-password');
      return;
    }
    if (!code) {
      router.replace('/recuperar-password/codigo');
      return;
    }

    setResetDetails({ email, code });
  }, [router]);

  const onSubmit = async (values: NewPasswordValues) => {
    if (!resetDetails) return;
    setFormAlert(null);
    setRequiresCodeVerification(false);

    try {
      const response = await authService.resetPassword({ ...resetDetails, ...values });
      clearPasswordResetSession();
      setFormAlert({ message: response.message, severity: 'info' });
      setComplete(true);
    } catch (error) {
      if (error instanceof ApiError && error.errors.code) {
        sessionStorage.removeItem(PASSWORD_RESET_STORAGE_KEYS.code);
        setFormAlert({ message: error.errors.code, severity: 'error' });
        setRequiresCodeVerification(true);
        return;
      }
      if (applyApiFieldErrors(error, setError)) return;
      setFormAlert(apiAlert(error, 'Não foi possível redefinir a password. Tenta novamente.'));
    }
  };

  if (!resetDetails) return null;

  if (complete) {
    return (
      <CampusVoiceAuthLayout title="Password redefinida">
        <Stack spacing={2.5} sx={{ alignItems: 'center', textAlign: 'center' }}>
          <CampusVoiceFormAlert message={formAlert?.message} severity={formAlert?.severity} />
          <CampusVoiceTextLink href="/login">Voltar ao login</CampusVoiceTextLink>
        </Stack>
      </CampusVoiceAuthLayout>
    );
  }

  return (
    <CampusVoiceAuthLayout
      title="Redefinir password"
      description="Escolhe uma nova password para a tua conta."
    >
      <Stack component="form" spacing={2.5} noValidate onSubmit={handleSubmit(onSubmit)}>
        <CampusVoiceFormAlert message={formAlert?.message} severity={formAlert?.severity} />

        <CampusVoicePasswordField
          label="Nova password"
          autoComplete="new-password"
          {...register('newPassword')}
          errorMessage={errors.newPassword?.message}
        />
        <CampusVoicePasswordField
          label="Confirmar nova password"
          autoComplete="new-password"
          {...register('confirmNewPassword')}
          errorMessage={errors.confirmNewPassword?.message}
        />

        <CampusVoiceTextLink
          onClick={() => {
            router.push('/recuperar-password/codigo');
          }}
          sx={{ alignSelf: 'center' }}
        >
          {requiresCodeVerification
            ? 'Introduzir novamente o código'
            : 'Voltar ao código'}
        </CampusVoiceTextLink>

        <CampusVoicePrimaryBtn type="submit" fullWidth loading={isSubmitting}>
          Guardar nova password
        </CampusVoicePrimaryBtn>
      </Stack>
    </CampusVoiceAuthLayout>
  );
}
