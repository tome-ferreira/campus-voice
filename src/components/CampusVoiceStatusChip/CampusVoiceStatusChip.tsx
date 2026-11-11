import Chip, { type ChipProps } from '@mui/material/Chip';
import type { PollStatus } from '@/types';

export type CampusVoiceStatusChipProps = Omit<ChipProps, 'label' | 'color'> & {
  status: PollStatus;
  /** "Aberta" / "Fechada" (vem da API) */
  label: string;
};

/** Estado da votação: "Aberta" / "Fechada". */
export function CampusVoiceStatusChip({ status, label, size = 'small', variant = 'outlined', ...rest }: CampusVoiceStatusChipProps) {
  return (
    <Chip
      label={label}
      color={status === 'open' ? 'success' : 'default'}
      size={size}
      variant={variant}
      {...rest}
    />
  );
}
