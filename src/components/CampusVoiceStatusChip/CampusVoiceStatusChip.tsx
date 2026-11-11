import Chip, { type ChipProps } from '@mui/material/Chip';
import type { PollStatus } from '@/types';

export type CampusVoiceStatusChipProps = Omit<ChipProps, 'label' | 'color'> & {
  status: PollStatus;
};

const LABELS: Record<PollStatus, string> = { open: 'Aberta', closed: 'Fechada' };

/** Estado da votação: "Aberta" / "Fechada". */
export function CampusVoiceStatusChip({ status, size = 'small', variant = 'outlined', ...rest }: CampusVoiceStatusChipProps) {
  return (
    <Chip
      label={LABELS[status]}
      color={status === 'open' ? 'success' : 'default'}
      size={size}
      variant={variant}
      {...rest}
    />
  );
}
