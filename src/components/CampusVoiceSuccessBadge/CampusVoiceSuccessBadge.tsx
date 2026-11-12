import Chip, { type ChipProps } from '@mui/material/Chip';
import CheckRounded from '@mui/icons-material/CheckRounded';

export type CampusVoiceSuccessBadgeProps = Omit<ChipProps, 'color' | 'icon'>;

/** Badge pequeno verde com visto. Por defeito "Aplicada" (sugestões aplicadas). */
export function CampusVoiceSuccessBadge({ label = 'Aplicada', size = 'small', sx, ...rest }: CampusVoiceSuccessBadgeProps) {
  return (
    <Chip
      color="success"
      icon={<CheckRounded />}
      label={label}
      size={size}
      sx={[{ alignSelf: 'flex-start' }, ...(Array.isArray(sx) ? sx : [sx])]}
      {...rest}
    />
  );
}
