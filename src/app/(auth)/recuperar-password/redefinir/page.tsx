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
import { useRequireAuthOption } from '@/lib/authOptions';
import { apiAlert, applyApiFieldErrors, type FormAlertState } from '@/lib/formErrors';
import {
  PASSWORD_RESET_STORAGE_KEYS,
  clearPasswordResetSession,
  usePasswordResetValue,
} from '@/lib/passwordResetSession';
import { ApiError, authService } from '@/services';

interface NewPasswordValues {
  newPassword: string;
  confirmNewPassword: string;
}

export default function ResetPasswordPage() {
  const { bfcacheId } = useRouter();
  return <ResetPasswordForm key={bfcacheId} />;
}

function ResetPasswordForm() {
  const router = useRouter();
  const email = usePasswordResetValue(PASSWORD_RESET_STORAGE_KEYS.email);
  const code = usePasswordResetValue(PASSWORD_RESET_STORAGE_KEYS.code);
  const [formAlert, setFormAlert] = useState<FormAlertState | null>(null);
  const [requiresCodeVerification, setRequiresCodeVerification] = useState(false);
  const [complete, setComplete] = useState(false);
  useRequireAuthOption('canRecoverPassword');
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<NewPasswordValues>({
    defaultValues: { newPassword: '', confirmNewPassword: '' },
  });

  useEffect(() => {
    // Depois de concluir, a sessão de recuperação é limpa: não redirecionar
    if (complete) return;
    if (email === null) router.replace('/recuperar-password');
    else if (code === null) router.replace('/recuperar-password/codigo');
  }, [complete, email, code, router]);

  const onSubmit = async (values: NewPasswordValues) => {
    if (!email || !code) return;
    setFormAlert(null);
    setRequiresCodeVerification(false);

    try {
      const response = await authService.resetPassword({ email, code, ...values });
      clearPasswordResetSession();
      setFormAlert({ message: response.message, severity: 'info' });
      setComplete(true);
    } catch (error) {
      if (error instanceof ApiError && error.errors.code) {
        setFormAlert({ message: error.errors.code, severity: 'error' });
        setRequiresCodeVerification(true);
        return;
      }
      if (applyApiFieldErrors(error, setError)) return;
      setFormAlert(apiAlert(error, 'Não foi possível redefinir a password. Tenta novamente.'));
    }
  };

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

  if (!email || !code) return null;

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
            // O código guardado já não serve: é preciso validá-lo outra vez
            if (requiresCodeVerification) sessionStorage.removeItem(PASSWORD_RESET_STORAGE_KEYS.code);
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
