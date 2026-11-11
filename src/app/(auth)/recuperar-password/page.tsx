'use client';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import {
  CampusVoiceAuthLayout,
  CampusVoiceFormAlert,
  CampusVoicePrimaryBtn,
  CampusVoiceTextField,
  CampusVoiceTextLink,
} from '@/components';
import { apiAlert, applyApiFieldErrors, type FormAlertState } from '@/lib/formErrors';
import { authService } from '@/services';

/** Coluna que ocupa o resto do ecrã em mobile, com o botão (último filho, `mt: 'auto'`) colado ao fundo. */
const columnSx = { flexGrow: 1, display: 'flex', flexDirection: 'column', gap: 2.5 } as const;

// TODO: a API responde 501 (recuperação ainda não implementada). Falta também o passo seguinte
// (abrir o link ou inserir o código recebido e definir a nova password), que ainda não tem mockup.
export default function PasswordResetPage() {
  const [formAlert, setFormAlert] = useState<FormAlertState | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<{ email: string }>({ defaultValues: { email: '' } });

  // O Next mantém as páginas visitadas escondidas (<Activity>): ao sair, a página volta ao início.
  useEffect(
    () => () => {
      reset();
      setFormAlert(null);
    },
    [reset],
  );

  const onSubmit = async ({ email }: { email: string }) => {
    setFormAlert(null);
    try {
      await authService.requestPasswordReset(email);
    } catch (error) {
      if (applyApiFieldErrors(error, setError)) return;
      setFormAlert(apiAlert(error, 'Não foi possível enviar o pedido. Tenta novamente.'));
    }
  };

  return (
    <CampusVoiceAuthLayout
      title="Redefinir password"
      description="Indica o email da tua conta e enviamos-te instruções para definires uma nova password."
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
          Confirmar
        </CampusVoicePrimaryBtn>
      </Box>
    </CampusVoiceAuthLayout>
  );
}
