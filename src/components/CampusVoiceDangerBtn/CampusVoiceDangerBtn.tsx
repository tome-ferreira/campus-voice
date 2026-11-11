import Button, { type ButtonProps } from '@mui/material/Button';

export type CampusVoiceDangerBtnProps = Omit<ButtonProps, 'color' | 'variant'> & {
  /** `outlined` (por defeito) para ações na página; `contained` para o confirmar dos modais `danger`. */
  variant?: 'outlined' | 'contained';
  loading?: boolean;
};

/** Botão vermelho para ações destrutivas ("Apagar sugestão", "Fechar votação agora", ...). */
export function CampusVoiceDangerBtn({ variant = 'outlined', loading = false, disabled, ...rest }: CampusVoiceDangerBtnProps) {
  return <Button variant={variant} color="error" loading={loading} disabled={disabled || loading} {...rest} />;
}
