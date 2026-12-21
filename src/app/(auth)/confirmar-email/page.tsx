'use client';

import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import {
  CampusVoiceAuthLayout,
  CampusVoiceCodeInput,
  CampusVoiceFormAlert,
  CampusVoicePrimaryBtn,
  CampusVoiceTextLink,
} from '@/components';
import { useRequireAuthOption } from '@/lib/authOptions';
import { apiAlert, type FormAlertState } from '@/lib/formErrors';
import { ApiError, authService } from '@/services';
import { useRouter } from 'next/navigation';

export default function ConfirmEmailPage() {
  const router = useRouter();
  const [code, setCode] = useState('');
  const [codeError, setCodeError] = useState<string | undefined>();
  const [formAlert, setFormAlert] = useState<FormAlertState | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  useRequireAuthOption('requiresEmailConfirmation');
  
  const confirm = async (value: string) => {
    if (submitting) return;
    setCodeError(undefined);
    setFormAlert(null);
    setSubmitting(true);
    try {
      await authService.confirmEmail(value);
      sessionStorage.removeItem('user_email');
      router.replace('/login');
    } catch (error) {
      if (error instanceof ApiError && error.errors.code) setCodeError(error.errors.code);
      else setFormAlert(apiAlert(error, 'Não foi possível confirmar o email. Tenta novamente.'));
    } finally {
      setSubmitting(false);
    }
  };

  const resend = async () => {
    if (resending) return;
    setResending(true);
    setFormAlert(null);
    try {
      const email = sessionStorage.getItem('user_email');
      await authService.resendCode(email ?? '');
    } catch (error) {
      setFormAlert(apiAlert(error, 'Não foi possível reenviar o código. Tenta novamente.'));
    } finally {
      setResending(false);
    }
  };

  return (
    <CampusVoiceAuthLayout
      title="Confirmar email"
      description="Insere o código de 6 dígitos que foi enviado para o teu email para confirmar o teu email e terminar de criar a tua conta"
    >
      <Stack
        component="form"
        spacing={3}
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          void confirm(code);
        }}
      >
        <CampusVoiceFormAlert message={formAlert?.message} severity={formAlert?.severity} />

        <CampusVoiceCodeInput
          autoFocus
          onChange={(value) => {
            setCode(value);
            setCodeError(undefined);
          }}
          onComplete={(value) => void confirm(value)}
          errorMessage={codeError}
          disabled={submitting}
        />

        <Typography variant="body2" sx={{ textAlign: 'center' }}>
          Não recebeste o código?{' '}
          <CampusVoiceTextLink onClick={resend} disabled={resending}>
            Reenviar
          </CampusVoiceTextLink>
        </Typography>

        <CampusVoicePrimaryBtn type="submit" fullWidth loading={submitting} disabled={!code}>
          Confirmar
        </CampusVoicePrimaryBtn>

        <Typography variant="body2" sx={{ textAlign: 'center' }}>
          <CampusVoiceTextLink href="/login">Voltar ao login</CampusVoiceTextLink>
        </Typography>
      </Stack>
    </CampusVoiceAuthLayout>
  );
}
