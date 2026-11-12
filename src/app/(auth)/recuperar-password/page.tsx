'use client';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import {
  CampusVoiceAuthLayout,
  CampusVoiceFormAlert,
  CampusVoicePrimaryBtn,
  CampusVoiceTextField,
  CampusVoiceTextLink,
} from '@/components';
import { ALLOWED_EMAIL_DOMAIN, passwordResetSchema, type PasswordResetFormValues } from '@/lib/validation';
import { authService, getErrorMessage } from '@/services';

/** Coluna que ocupa o resto do ecrã em mobile, com o botão (último filho, `mt: 'auto'`) colado ao fundo. */
const columnSx = { flexGrow: 1, display: 'flex', flexDirection: 'column', gap: 2.5 } as const;

// TODO: falta o passo seguinte (abrir o link ou inserir o código recebido e definir a nova password),
// que ainda não tem mockup.
export default function PasswordResetPage() {
  const [sent, setSent] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<PasswordResetFormValues>({
    resolver: zodResolver(passwordResetSchema),
    defaultValues: { email: '' },
  });

  // O Next mantém as páginas visitadas escondidas (<Activity>) com o estado preservado:
  // ao sair, a página volta ao início para o próximo pedido.
  useEffect(
    () => () => {
      reset();
      setSent(false);
      setFormError(null);
    },
    [reset],
  );

  const onSubmit = async ({ email }: PasswordResetFormValues) => {
    setFormError(null);
    try {
      await authService.requestPasswordReset(email);
      setSent(true);
    } catch (error) {
      setFormError(getErrorMessage(error));
    }
  };

  if (sent) {
    return (
      <CampusVoiceAuthLayout title="Redefinir password">
        <Box sx={columnSx}>
          {/* por segurança, a mensagem é a mesma quer o email exista quer não */}
          <CampusVoiceFormAlert
            severity="success"
            message="Se existir uma conta com este email, enviámos instruções para redefinires a password."
          />
          <CampusVoicePrimaryBtn href="/login" fullWidth sx={{ mt: 'auto' }}>
            Voltar ao login
          </CampusVoicePrimaryBtn>
        </Box>
      </CampusVoiceAuthLayout>
    );
  }

  return (
    <CampusVoiceAuthLayout
      title="Redefinir password"
      description="Indica o email da tua conta e enviamos-te instruções para definires uma nova password."
    >
      <Box component="form" noValidate onSubmit={handleSubmit(onSubmit)} sx={columnSx}>
        <CampusVoiceFormAlert message={formError} />

        <CampusVoiceTextField
          label="Email"
          type="email"
          autoComplete="email"
          inputMode="email"
          helperText={`Apenas emails com domínio ${ALLOWED_EMAIL_DOMAIN} são permitidos`}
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
