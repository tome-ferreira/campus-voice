import Alert, { type AlertProps } from '@mui/material/Alert';

export type CampusVoiceFormAlertProps = Omit<AlertProps, 'children'> & {
  /** Sem mensagem não mostra nada. */
  message?: string | null;
};

/** Erro (ou aviso) ao nível do formulário, ex.: "Email ou password incorretos." */
export function CampusVoiceFormAlert({ message, severity = 'error', ...rest }: CampusVoiceFormAlertProps) {
  if (!message) return null;
  return (
    <Alert severity={severity} role="alert" {...rest}>
      {message}
    </Alert>
  );
}
