import Box, { type BoxProps } from '@mui/material/Box';
import Typography from '@mui/material/Typography';

export type CampusVoiceDateRangeProps = Omit<BoxProps, 'children'> & {
  /** "Abriu: 10/10/2026" ou "Abre: ..." (vem da API) */
  openedAtLabel: string;
  /** "Fecha: 30/11/2026" ou "Fechou: ..." (vem da API) */
  closesAtLabel: string;
};

/** Data de abertura à esquerda e de fecho à direita. */
export function CampusVoiceDateRange({ openedAtLabel, closesAtLabel, sx, ...rest }: CampusVoiceDateRangeProps) {
  return (
    <Box
      sx={[
        { display: 'flex', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap', color: 'text.secondary' },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
      {...rest}
    >
      <Typography variant="body2" color="inherit">
        {openedAtLabel}
      </Typography>
      <Typography variant="body2" color="inherit">
        {closesAtLabel}
      </Typography>
    </Box>
  );
}
