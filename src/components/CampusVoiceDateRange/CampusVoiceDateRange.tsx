import Box, { type BoxProps } from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { isFutureIso } from '@/lib/dateTime';
import { formatDate } from '@/lib/formatRelativeTime';

export type CampusVoiceDateRangeProps = Omit<BoxProps, 'children'> & {
  /** ISO 8601 */
  openedAt: string;
  /** ISO 8601 */
  closesAt: string;
  /** Votação já fechou? Muda "Fecha" para "Fechou". */
  closed?: boolean;
};

/** "Abriu: dd/mm/aaaa" (ou "Abre:", se ainda não abriu) à esquerda e "Fecha: dd/mm/aaaa" à direita. */
export function CampusVoiceDateRange({ openedAt, closesAt, closed = false, sx, ...rest }: CampusVoiceDateRangeProps) {
  const notOpenYet = isFutureIso(openedAt);
  return (
    <Box
      sx={[
        { display: 'flex', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap', color: 'text.secondary' },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
      {...rest}
    >
      <Typography variant="body2" color="inherit">
        {notOpenYet ? 'Abre' : 'Abriu'}: <time dateTime={openedAt}>{formatDate(openedAt)}</time>
      </Typography>
      <Typography variant="body2" color="inherit">
        {closed ? 'Fechou' : 'Fecha'}: <time dateTime={closesAt}>{formatDate(closesAt)}</time>
      </Typography>
    </Box>
  );
}
