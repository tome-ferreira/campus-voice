'use client';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  CampusVoiceAuthLayout,
  CampusVoiceCodeInput,
  CampusVoiceFormAlert,
  CampusVoicePrimaryBtn,
  CampusVoiceTextLink,
} from '@/components';
import { useAsync } from '@/lib/useAsync';
import { codeSchema } from '@/lib/validation';
import { authService, getErrorMessage } from '@/services';

const RESEND_COOLDOWN_SECONDS = 30;

export default function ConfirmEmailPage() {
  const router = useRouter();
  const pending = useAsync(async () => authService.getPendingEmail(), 'pending-email');
  const email = pending.data ?? null;

  const [code, setCode] = useState('');
  const [codeError, setCodeError] = useState<string | undefined>();
  const [formError, setFormError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(RESEND_COOLDOWN_SECONDS);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [secondsLeft]);

  const confirm = async (value: string) => {
    if (!email || submitting) return;
    const parsed = codeSchema.safeParse(value);
    if (!parsed.success) {
      setCodeError(parsed.error.issues[0]?.message);
      return;
    }
    setCodeError(undefined);
    setFormError(null);
    setSubmitting(true);
    try {
      await authService.confirmEmail({ email, code: parsed.data });
      router.replace('/');
    } catch (error) {
      setFormError(getErrorMessage(error));
      setSubmitting(false);
    }
  };

  const resend = async () => {
    if (!email || secondsLeft > 0 || resending) return;
    setResending(true);
    setFormError(null);
    try {
      await authService.resendCode(email);
      setInfo('Enviámos um novo código para o teu email.');
      setSecondsLeft(RESEND_COOLDOWN_SECONDS);
    } catch (error) {
      setFormError(getErrorMessage(error));
    } finally {
      setResending(false);
    }
  };

  const missingEmail = !pending.loading && !email;

  return (
    <CampusVoiceAuthLayout
      title="Confirmar email"
      description="Insere o código de 6 dígitos que foi enviado para o teu email para confirmar o teu email e terminar de criar a tua conta"
    >
      {missingEmail ? (
        <Stack spacing={2} sx={{ textAlign: 'center' }}>
          <CampusVoiceFormAlert severity="warning" message="Não há nenhuma conta à espera de confirmação neste dispositivo." />
          <Typography variant="body2">
            <CampusVoiceTextLink href="/registar">Criar conta</CampusVoiceTextLink> ou{' '}
            <CampusVoiceTextLink href="/login">fazer login</CampusVoiceTextLink>
          </Typography>
        </Stack>
      ) : (
        <Stack
          component="form"
          spacing={3}
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            void confirm(code);
          }}
        >
          <CampusVoiceFormAlert message={formError} />
          <CampusVoiceFormAlert message={info} severity="success" onClose={() => setInfo(null)} />

          {email && (
            <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', mt: '0 !important' }}>
              Enviado para <Box component="strong" sx={{ color: 'text.primary' }}>{email}</Box>
            </Typography>
          )}

          <CampusVoiceCodeInput
            autoFocus
            onChange={(value) => {
              setCode(value);
              setCodeError(undefined);
            }}
            onComplete={(value) => void confirm(value)}
            errorMessage={codeError}
            disabled={submitting || pending.loading}
          />

          <Typography variant="body2" sx={{ textAlign: 'center' }}>
            Não recebeste o código?{' '}
            <CampusVoiceTextLink onClick={resend} disabled={secondsLeft > 0 || resending}>
              {secondsLeft > 0 ? `Reenviar (${secondsLeft} s)` : 'Reenviar'}
            </CampusVoiceTextLink>
          </Typography>

          <CampusVoicePrimaryBtn type="submit" fullWidth loading={submitting} disabled={pending.loading}>
            Confirmar
          </CampusVoicePrimaryBtn>
        </Stack>
      )}
    </CampusVoiceAuthLayout>
  );
}
