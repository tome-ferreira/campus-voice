'use client';

import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useEffect, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import {
  CampusVoiceAuthLayout,
  CampusVoiceCodeInput,
  CampusVoiceFormAlert,
  CampusVoicePrimaryBtn,
  CampusVoiceTextLink,
} from '@/components';
import { useRequireAuthOption } from '@/lib/authOptions';
import { apiAlert, type FormAlertState } from '@/lib/formErrors';
import {
  PASSWORD_RESET_STORAGE_KEYS,
  clearPasswordResetSession,
  usePasswordResetValue,
} from '@/lib/passwordResetSession';
import { ApiError, authService } from '@/services';

export default function VerifyPasswordResetCodePage() {
  const { bfcacheId } = useRouter();
  return <VerifyPasswordResetCode key={bfcacheId} />;
}

function VerifyPasswordResetCode() {
  const router = useRouter();
  const email = usePasswordResetValue(PASSWORD_RESET_STORAGE_KEYS.email);
  const requestMessage = usePasswordResetValue(PASSWORD_RESET_STORAGE_KEYS.message) ?? null;
  const [code, setCode] = useState('');
  const [codeError, setCodeError] = useState<string>();
  const [formAlert, setFormAlert] = useState<FormAlertState | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  useRequireAuthOption('canRecoverPassword');

  useEffect(() => {
    if (email === null) router.replace('/recuperar-password');
  }, [email, router]);

  const verifyCode = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!email || code.length !== 6 || isSubmitting) return;

    setIsSubmitting(true);
    setCodeError(undefined);
    setFormAlert(null);
    try {
      await authService.verifyPasswordResetCode({ email, code });
      sessionStorage.setItem(PASSWORD_RESET_STORAGE_KEYS.code, code);
      router.push('/recuperar-password/redefinir');
    } catch (error) {
      if (error instanceof ApiError && error.errors.code) {
        setCodeError(error.errors.code);
      } else {
        setFormAlert(apiAlert(error, 'Não foi possível confirmar o código. Tenta novamente.'));
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!email) return null;

  return (
    <CampusVoiceAuthLayout
      title="Confirmar código"
      description="Insere o código de 6 dígitos que enviámos para o teu email."
    >
      <Stack component="form" spacing={2.5} noValidate onSubmit={verifyCode}>
        <CampusVoiceFormAlert message={requestMessage} severity="info" />
        <CampusVoiceFormAlert message={formAlert?.message} severity={formAlert?.severity} />

        <CampusVoiceCodeInput
          autoFocus
          label="Código de recuperação"
          onChange={(value) => {
            setCode(value);
            setCodeError(undefined);
          }}
          errorMessage={codeError}
          disabled={isSubmitting}
        />

        <Typography variant="body2" sx={{ textAlign: 'center' }}>
          Email errado?{' '}
          <CampusVoiceTextLink
            onClick={() => {
              clearPasswordResetSession();
              router.push('/recuperar-password');
            }}
          >
            Alterar email
          </CampusVoiceTextLink>
        </Typography>

        <CampusVoiceTextLink href="/login" sx={{ textAlign: 'center' }}>
          Voltar ao login
        </CampusVoiceTextLink>

        <CampusVoicePrimaryBtn
          type="submit"
          fullWidth
          loading={isSubmitting}
          disabled={code.length !== 6}
        >
          Confirmar código
        </CampusVoicePrimaryBtn>
      </Stack>
    </CampusVoiceAuthLayout>
  );
}
