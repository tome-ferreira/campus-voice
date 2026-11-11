import Stack, { type StackProps } from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import EditOutlined from '@mui/icons-material/EditOutlined';
import { CampusVoiceAvatar } from '../CampusVoiceAvatar';
import { CampusVoiceSecondaryBtn } from '../CampusVoiceSecondaryBtn';

export type CampusVoiceProfileHeaderProps = Omit<StackProps, 'children'> & {
  name: string;
  email: string;
  avatarUrl?: string;
  onEdit?: () => void;
};

/** Avatar, nome, email e botão "Editar conta". */
export function CampusVoiceProfileHeader({ name, email, avatarUrl, onEdit, sx, ...rest }: CampusVoiceProfileHeaderProps) {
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
      <CampusVoiceSecondaryBtn startIcon={<EditOutlined />} onClick={onEdit}>
        Editar conta
      </CampusVoiceSecondaryBtn>
    </Stack>
  );
}
