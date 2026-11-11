import Box, { type BoxProps } from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { formatRelativeTime } from '@/lib/formatRelativeTime';
import { CampusVoiceAvatar } from '../CampusVoiceAvatar';

export type CampusVoiceUserMetaProps = Omit<BoxProps, 'children'> & {
  name: string;
  /** ISO 8601 */
  createdAt: string;
  avatarUrl?: string;
  size?: 'small' | 'medium';
};

/** Avatar + nome do autor e, à direita, o tempo relativo ("Há 2 horas"). */
export function CampusVoiceUserMeta({ name, createdAt, avatarUrl, size = 'medium', sx, ...rest }: CampusVoiceUserMetaProps) {
  const small = size === 'small';
  return (
    <Box
      sx={[{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }, ...(Array.isArray(sx) ? sx : [sx])]}
      {...rest}
    >
      <CampusVoiceAvatar name={name} src={avatarUrl} size={small ? 24 : 32} />
      <Typography variant={small ? 'body2' : 'subtitle2'} sx={{ fontWeight: 600, flex: 1, minWidth: 0 }} noWrap>
        {name}
      </Typography>
      <Typography
        component="time"
        dateTime={createdAt}
        variant={small ? 'caption' : 'body2'}
        color="text.secondary"
        sx={{ flexShrink: 0 }}
      >
        {formatRelativeTime(createdAt)}
      </Typography>
    </Box>
  );
}
