import Stack, { type StackProps } from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import EditOutlined from '@mui/icons-material/EditOutlined';
import type { ReactNode } from 'react';
import { CampusVoiceAvatar } from '../CampusVoiceAvatar';
import { CampusVoiceSecondaryBtn } from '../CampusVoiceSecondaryBtn';

export type CampusVoiceProfileHeaderProps = Omit<StackProps, 'children'> & {
  name: string;
  email: string;
  avatarUrl?: string;
  /** Destino do botão "Editar conta". */
  editHref?: string;
  onEdit?: () => void;
  /** Mostra o botão "Editar conta". Escondido no próprio ecrã de edição. */
  showEditButton?: boolean;
  /** Ex.: `CampusVoiceRoleChip` no perfil da administração. */
  badge?: ReactNode;
};

/** Avatar, nome, email e (opcionalmente) botão "Editar conta". */
export function CampusVoiceProfileHeader({
  name,
  email,
  avatarUrl,
  editHref,
  onEdit,
  showEditButton = true,
  badge,
  sx,
  ...rest
}: CampusVoiceProfileHeaderProps) {
  return (
    <Stack
      spacing={1.5}
      sx={[{ alignItems: 'center', textAlign: 'center' }, ...(Array.isArray(sx) ? sx : [sx])]}
      {...rest}
    >
      <CampusVoiceAvatar name={name} src={avatarUrl} size={88} />
      <div>
        <Typography variant="h4" component="p">
          {name}
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ overflowWrap: 'anywhere' }}>
          {email}
        </Typography>
      </div>
      {badge}
      {showEditButton && (
        <CampusVoiceSecondaryBtn startIcon={<EditOutlined />} href={editHref} onClick={onEdit}>
          Editar conta
        </CampusVoiceSecondaryBtn>
      )}
    </Stack>
  );
}
