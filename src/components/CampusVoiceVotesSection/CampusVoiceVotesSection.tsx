import Box, { type BoxProps } from '@mui/material/Box';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import ArrowDownwardRounded from '@mui/icons-material/ArrowDownwardRounded';
import ArrowUpwardRounded from '@mui/icons-material/ArrowUpwardRounded';
import type { VoteValue } from '@/types';
import { CampusVoiceIconBtn } from '../CampusVoiceIconBtn';

export const APPLIED_VOTES_REASON = 'Esta sugestão já foi aplicada';

export type CampusVoiceVotesSectionProps = Omit<BoxProps, 'onChange'> & {
  score: number;
  userVote: VoteValue;
  /** Recebe o novo voto. Clicar no voto já ativo envia `null` (remove o voto). */
  onVote: (value: VoteValue) => void;
  size?: 'small' | 'medium';
  orientation?: 'vertical' | 'horizontal';
  disabled?: boolean;
  /** Porque está desativado (ex.: sugestão aplicada). Aparece num tooltip e é anunciado aos leitores de ecrã. */
  disabledReason?: string;
};

/** Seta para cima, pontuação e seta para baixo. O voto ativo fica destacado a amarelo. */
export function CampusVoiceVotesSection({
  score,
  userVote,
  onVote,
  size = 'medium',
  orientation = 'vertical',
  disabled = false,
  disabledReason,
  sx,
  ...rest
}: CampusVoiceVotesSectionProps) {
  const toggle = (value: Exclude<VoteValue, null>) => onVote(userVote === value ? null : value);
  const iconSize = size === 'small' ? 'small' : 'medium';
  const reason = disabled ? disabledReason : undefined;

  const buttonSx = (active: boolean) => ({
    color: active ? 'primary.contrastText' : 'text.secondary',
    bgcolor: active ? 'primary.main' : 'transparent',
    '&:hover': { bgcolor: active ? 'primary.light' : 'neutral.100' },
    // o voto do utilizador continua visível mesmo com os botões desativados
    '&.Mui-disabled': active ? { bgcolor: 'primary.light', color: 'primary.contrastText' } : undefined,
  });

  const group = (
    <Box
      role="group"
      aria-label={reason ? `Votos (${reason})` : 'Votos'}
      sx={[
        {
          display: 'flex',
          flexDirection: orientation === 'vertical' ? 'column' : 'row',
          alignItems: 'center',
          gap: 0.25,
          flexShrink: 0,
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
      {...rest}
    >
      <CampusVoiceIconBtn
        aria-label={userVote === 'up' ? 'Remover voto a favor' : 'Votar a favor'}
        aria-pressed={userVote === 'up'}
        disabled={disabled}
        onClick={() => toggle('up')}
        sx={buttonSx(userVote === 'up')}
      >
        <ArrowUpwardRounded fontSize={iconSize} />
      </CampusVoiceIconBtn>
      <Typography
        component="span"
        aria-label={`Pontuação: ${score}`}
        aria-live="polite"
        variant={size === 'small' ? 'subtitle2' : 'h6'}
        sx={{
          minWidth: 32,
          textAlign: 'center',
          fontWeight: 700,
          fontVariantNumeric: 'tabular-nums',
          color: userVote ? 'text.primary' : 'text.secondary',
        }}
      >
        {score}
      </Typography>
      <CampusVoiceIconBtn
        aria-label={userVote === 'down' ? 'Remover voto contra' : 'Votar contra'}
        aria-pressed={userVote === 'down'}
        disabled={disabled}
        onClick={() => toggle('down')}
        sx={buttonSx(userVote === 'down')}
      >
        <ArrowDownwardRounded fontSize={iconSize} />
      </CampusVoiceIconBtn>
    </Box>
  );

  // o tooltip fica no grupo (os botões desativados não recebem eventos do rato)
  return reason ? (
    <Tooltip title={reason} placement="top">
      {group}
    </Tooltip>
  ) : (
    group
  );
}
