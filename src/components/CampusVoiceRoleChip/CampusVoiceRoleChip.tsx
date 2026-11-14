import Chip, { type ChipProps } from '@mui/material/Chip';
import type { UserRole } from '@/types';

export type CampusVoiceRoleChipProps = Omit<ChipProps, 'label' | 'color'> & {
  role: UserRole;
  /** "Admin" / "Utilizador" (vem da API) */
  label: string;
};

/** Papel do utilizador: "Admin" (amarelo) / "Utilizador" (outlined). */
export function CampusVoiceRoleChip({ role, label, size = 'small', ...rest }: CampusVoiceRoleChipProps) {
  const admin = role === 'admin';
  return (
    <Chip
      label={label}
      color={admin ? 'primary' : 'default'}
      variant={admin ? 'filled' : 'outlined'}
      size={size}
      {...rest}
    />
  );
}
