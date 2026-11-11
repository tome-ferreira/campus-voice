import Box from '@mui/material/Box';
import Typography, { type TypographyProps } from '@mui/material/Typography';
import type { ReactNode } from 'react';

export type CampusVoiceSectionTitleProps = TypographyProps & {
  /** Slot à direita (ex.: select de ordenação). */
  action?: ReactNode;
};

/** Título de secção (h2) com ação opcional à direita. */
export function CampusVoiceSectionTitle({ action, children, sx, ...rest }: CampusVoiceSectionTitleProps) {
  const title = (
    <Typography variant="h4" component="h2" sx={action ? undefined : sx} {...rest}>
      {children}
    </Typography>
  );
  if (!action) return title;

  return (
    <Box sx={[{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2 }, ...(Array.isArray(sx) ? sx : [sx])]}>
      {title}
      {action}
    </Box>
  );
}
