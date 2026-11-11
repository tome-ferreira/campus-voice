import Button, { type ButtonProps } from '@mui/material/Button';

export type CampusVoicePrimaryBtnProps = Omit<ButtonProps, 'variant' | 'color'> & {
  /** Mostra um spinner e desativa o botão. */
  loading?: boolean;
};

/** Botão de ação principal (contained, amarelo). */
export function CampusVoicePrimaryBtn({ loading = false, disabled, size = 'large', ...rest }: CampusVoicePrimaryBtnProps) {
  return (
    <Button
      variant="contained"
      color="primary"
      size={size}
      loading={loading}
      disabled={disabled || loading}
      {...rest}
    />
  );
}
