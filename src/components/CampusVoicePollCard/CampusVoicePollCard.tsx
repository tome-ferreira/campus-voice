import Box from '@mui/material/Box';
import Card, { type CardProps } from '@mui/material/Card';
import CardActionArea from '@mui/material/CardActionArea';
import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';
import CheckRounded from '@mui/icons-material/CheckRounded';
import ChevronRightRounded from '@mui/icons-material/ChevronRightRounded';
import type { PollStatus } from '@/types';
import { CampusVoiceDateRange } from '../CampusVoiceDateRange';
import { CampusVoiceStatusChip } from '../CampusVoiceStatusChip';

export type CampusVoicePollCardProps = Omit<CardProps, 'title'> & {
  title: string;
  /** ISO 8601 */
  openedAt: string;
  /** ISO 8601 */
  closesAt: string;
  status: PollStatus;
  /** O utilizador já votou? Mostra "Já votaste". */
  voted?: boolean;
  href: string;
};

/** Card clicável de uma votação: título + datas (ou "Fechada"). */
export function CampusVoicePollCard({ title, openedAt, closesAt, status, voted = false, href, ...rest }: CampusVoicePollCardProps) {
  const closed = status === 'closed';
  return (
    <Card component="article" {...rest}>
      <CardActionArea href={href} sx={{ p: 2, height: '100%', display: 'flex', alignItems: 'center', gap: 1 }}>
        <Box sx={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 1.25 }}>
          <Typography variant="h5" component="h2" sx={{ color: closed ? 'text.secondary' : 'text.primary' }}>
            {title}
          </Typography>
          {closed ? (
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
              <CampusVoiceStatusChip status="closed" />
              {voted && <Chip size="small" icon={<CheckRounded />} label="Votaste" variant="outlined" />}
            </Box>
          ) : (
            <>
              <CampusVoiceDateRange openedAt={openedAt} closesAt={closesAt} />
              {voted && (
                <Chip
                  size="small"
                  icon={<CheckRounded />}
                  label="Já votaste"
                  sx={{ alignSelf: 'flex-start', bgcolor: 'neutral.100' }}
                />
              )}
            </>
          )}
        </Box>
        <ChevronRightRounded sx={{ color: 'text.secondary' }} />
      </CardActionArea>
    </Card>
  );
}
