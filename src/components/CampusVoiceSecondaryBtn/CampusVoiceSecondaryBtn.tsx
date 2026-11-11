import Button, { type ButtonProps } from '@mui/material/Button';

export type CampusVoiceSecondaryBtnProps = Omit<ButtonProps, 'variant' | 'color'> & {
  loading?: boolean;
};

/** Botão secundário (outlined, em ink). Ex.: "Editar conta", "Terminar sessão". */
export function CampusVoiceSecondaryBtn({ loading = false, disabled, ...rest }: CampusVoiceSecondaryBtnProps) {
  return <Button variant="outlined" color="secondary" loading={loading} disabled={disabled || loading} {...rest} />;
}
