import Chip, { type ChipProps } from '@mui/material/Chip';
import type { UserRole } from '@/types';

export type CampusVoiceRoleChipProps = Omit<ChipProps, 'label' | 'color'> & {
  role: UserRole;
};

export const ROLE_LABELS: Record<UserRole, string> = { admin: 'Admin', user: 'Utilizador' };

/** Papel do utilizador: "Admin" (amarelo) / "Utilizador" (outlined). */
export function CampusVoiceRoleChip({ role, size = 'small', ...rest }: CampusVoiceRoleChipProps) {
  const admin = role === 'admin';
  return (
    <Chip
      label={ROLE_LABELS[role]}
      color={admin ? 'primary' : 'default'}
      variant={admin ? 'filled' : 'outlined'}
      size={size}
      {...rest}
    />
  );
}
