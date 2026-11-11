import Stack, { type StackProps } from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import InboxOutlined from '@mui/icons-material/InboxOutlined';
import type { ReactNode } from 'react';

export type CampusVoiceEmptyStateProps = Omit<StackProps, 'title'> & {
  title: string;
  description?: ReactNode;
  icon?: ReactNode;
  /** Ex.: botão "Nova sugestão". */
  action?: ReactNode;
};

/** Estado de lista vazia. */
export function CampusVoiceEmptyState({ title, description, icon, action, sx, ...rest }: CampusVoiceEmptyStateProps) {
  return (
    <Stack
      spacing={1.5}
      sx={[
        {
          alignItems: 'center',
          textAlign: 'center',
          py: 6,
          px: 3,
          border: 1,
          borderStyle: 'dashed',
          borderColor: 'divider',
          borderRadius: '16px',
          color: 'text.secondary',
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
      {...rest}
    >
      <Stack sx={{ color: 'ink.300', '& svg': { fontSize: 48 } }}>{icon ?? <InboxOutlined />}</Stack>
      <Typography variant="h6" component="p" color="text.primary">
        {title}
      </Typography>
      {description && <Typography variant="body2">{description}</Typography>}
      {action}
    </Stack>
  );
}
