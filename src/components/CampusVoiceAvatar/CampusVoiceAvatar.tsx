import Avatar, { type AvatarProps } from '@mui/material/Avatar';
import PersonRounded from '@mui/icons-material/PersonRounded';

export type CampusVoiceAvatarProps = Omit<AvatarProps, 'children'> & {
  /** Nome completo (usado no `alt`). */
  name?: string;
  /** Lado em px. */
  size?: number;
};

/** Avatar do utilizador: foto se existir, senão o ícone de pessoa. */
export function CampusVoiceAvatar({ name, src, size = 32, sx, ...rest }: CampusVoiceAvatarProps) {
  return (
    <Avatar
      src={src}
      alt={name}
      sx={[
        { width: size, height: size, bgcolor: 'ink.100', color: 'ink.500' },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
      {...rest}
    >
      <PersonRounded sx={{ fontSize: size * 0.7 }} />
    </Avatar>
  );
}
