'use client';

import Box from '@mui/material/Box';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { ROUTES, type AppArea } from '@/lib/routes';
import { useAsync } from '@/lib/useAsync';
import { useLeaveConfirmation } from '@/lib/useLeaveConfirmation';
import { editAccountSchema, hasPasswordChange, type EditAccountFormValues } from '@/lib/validation';
import { InvalidCurrentPasswordError, getErrorMessage, userService } from '@/services';
import { LAYOUT } from '@/theme/layout';
import type { User } from '@/types';
import { CampusVoiceErrorState } from '../CampusVoiceErrorState';
import { CampusVoiceFormAlert } from '../CampusVoiceFormAlert';
import { CampusVoiceModal } from '../CampusVoiceModal';
import { CampusVoicePageHeader } from '../CampusVoicePageHeader';
import { CampusVoicePasswordField } from '../CampusVoicePasswordField';
import { CampusVoicePrimaryBtn } from '../CampusVoicePrimaryBtn';
import { CampusVoiceProfileHeader } from '../CampusVoiceProfileHeader';
import { CampusVoiceProfileHeaderSkeleton } from '../CampusVoiceProfileHeaderSkeleton';
import { CampusVoiceSectionTitle } from '../CampusVoiceSectionTitle';
import { CampusVoiceTextField } from '../CampusVoiceTextField';

export interface CampusVoiceEditAccountViewProps {
  /** Define para onde se volta (`/perfil` ou `/admin/perfil`). */
  mode: AppArea;
}

const PASSWORD_FIELDS = ['currentPassword', 'newPassword', 'confirmNewPassword'] as const;

const toFormValues = (user: User): EditAccountFormValues => ({
  firstName: user.firstName,
  lastName: user.lastName,
  currentPassword: '',
  newPassword: '',
  confirmNewPassword: '',
});

/** Em desktop o formulário não precisa da largura toda do conteúdo. */
const contentSx = { maxWidth: { md: 560 } } as const;

/** "Editar conta", partilhado por `/perfil/editar` e `/admin/perfil/editar`. */
export function CampusVoiceEditAccountView({ mode }: CampusVoiceEditAccountViewProps) {
  const profileHref = ROUTES[mode].profile;
  const user = useAsync(() => userService.getCurrentUser(), 'me');

  return (
    <>
      <CampusVoicePageHeader backHref={profileHref} title="Editar conta" />

      {user.loading && <EditAccountSkeleton />}
      {user.error !== undefined && (
        <CampusVoiceErrorState title="Não foi possível carregar a tua conta" onRetry={user.reload} />
      )}
      {/* o formulário só monta com os dados, para os valores por defeito (e o `isDirty`) partirem deles */}
      {user.data && (
        <EditAccountForm user={user.data} profileHref={profileHref} onSaved={(updated) => user.setData(() => updated)} />
      )}
    </>
  );
}

function EditAccountSkeleton() {
  return (
    <Stack spacing={3} sx={contentSx}>
      <CampusVoiceProfileHeaderSkeleton />
      <Stack spacing={2.5} aria-hidden>
        <Skeleton variant="text" width={140} sx={{ fontSize: '1.25rem' }} />
        <Skeleton variant="rounded" height={56} />
        <Skeleton variant="rounded" height={56} />
      </Stack>
    </Stack>
  );
}

interface EditAccountFormProps {
  user: User;
  /** Para onde voltar. Ao guardar acrescenta-se `?saved=1`, que mostra "Alterações guardadas" no perfil. */
  profileHref: string;
  onSaved: (user: User) => void;
}

function EditAccountForm({ user, profileHref, onSaved }: EditAccountFormProps) {
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    resetField,
    setError,
    formState: { errors, isDirty, isSubmitting },
  } = useForm<EditAccountFormValues>({
    resolver: zodResolver(editAccountSchema),
    defaultValues: toFormValues(user),
  });
  const leave = useLeaveConfirmation(isDirty && !isSubmitting);

  // O Next mantém as páginas visitadas escondidas (<Activity>) com o estado preservado.
  // Ao sair (cleanup) e quando o utilizador muda, o formulário volta aos dados guardados.
  useEffect(() => {
    reset(toFormValues(user));
    return () => {
      reset(toFormValues(user));
      setFormError(null);
    };
  }, [user, reset]);

  const onSubmit = async (values: EditAccountFormValues) => {
    setFormError(null);
    const firstName = values.firstName.trim();
    const lastName = values.lastName.trim();
    const namesChanged = firstName !== user.firstName || lastName !== user.lastName;
    let passwordChanged = false;
    let updated = user;

    try {
      // a password primeiro: se a atual estiver errada, não se guarda nada
      if (hasPasswordChange(values)) {
        await userService.changePassword({ currentPassword: values.currentPassword, newPassword: values.newPassword });
        passwordChanged = true;
      }
      if (namesChanged) updated = await userService.updateProfile({ firstName, lastName });
    } catch (error) {
      if (error instanceof InvalidCurrentPasswordError) {
        setError('currentPassword', { message: error.message }, { shouldFocus: true });
        return;
      }
      if (passwordChanged) {
        PASSWORD_FIELDS.forEach((field) => resetField(field, { defaultValue: '' }));
        setFormError('A password foi alterada, mas não foi possível guardar o nome. Tenta novamente.');
        return;
      }
      setFormError(getErrorMessage(error, 'Não foi possível guardar as alterações. Tenta novamente.'));
      return;
    }

    onSaved(updated);
    router.replace(`${profileHref}?saved=1`);
  };

  return (
    <>
      <Stack component="form" spacing={3} noValidate onSubmit={handleSubmit(onSubmit)} sx={contentSx}>
        {/* email só de leitura: não pode ser alterado */}
        <CampusVoiceProfileHeader
          name={`${user.firstName} ${user.lastName}`}
          email={user.email}
          avatarUrl={user.avatarUrl}
          showEditButton={false}
        />

        <CampusVoiceFormAlert message={formError} />

        <Stack spacing={2.5} component="section" aria-labelledby="dados-pessoais">
          <CampusVoiceSectionTitle id="dados-pessoais">Dados pessoais</CampusVoiceSectionTitle>
          <CampusVoiceTextField
            label="Nome"
            autoComplete="given-name"
            {...register('firstName')}
            errorMessage={errors.firstName?.message}
          />
          <CampusVoiceTextField
            label="Apelido"
            autoComplete="family-name"
            {...register('lastName')}
            errorMessage={errors.lastName?.message}
          />
        </Stack>

        <Stack spacing={2.5} component="section" aria-labelledby="alterar-password">
          <CampusVoiceSectionTitle id="alterar-password">Alterar password</CampusVoiceSectionTitle>
          <CampusVoicePasswordField
            label="Password antiga"
            autoComplete="current-password"
            helperText="Preenche só se quiseres alterar a password"
            {...register('currentPassword')}
            errorMessage={errors.currentPassword?.message}
          />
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
        </Stack>

        {/* mobile: colado ao fundo, por cima da bottom nav */}
        <Box
          sx={{
            position: { xs: 'sticky', md: 'static' },
            bottom: `calc(${LAYOUT.bottomNavHeight}px + env(safe-area-inset-bottom))`,
            zIndex: 1,
            py: { xs: 1.5, md: 0 },
            bgcolor: 'background.default',
          }}
        >
          <CampusVoicePrimaryBtn type="submit" fullWidth loading={isSubmitting} disabled={!isDirty}>
            Guardar
          </CampusVoicePrimaryBtn>
        </Box>
      </Stack>

      <CampusVoiceModal
        open={leave.open}
        title="Sair sem guardar?"
        confirmLabel="Sair sem guardar"
        cancelLabel="Continuar a editar"
        onConfirm={leave.confirm}
        onClose={leave.cancel}
      >
        Tens alterações por guardar. Se saíres agora, vais perdê-las.
      </CampusVoiceModal>
    </>
  );
}
