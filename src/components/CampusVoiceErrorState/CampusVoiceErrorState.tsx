import ErrorOutlineRounded from '@mui/icons-material/ErrorOutlineRounded';
import { CampusVoiceEmptyState, type CampusVoiceEmptyStateProps } from '../CampusVoiceEmptyState';
import { CampusVoiceSecondaryBtn } from '../CampusVoiceSecondaryBtn';

export type CampusVoiceErrorStateProps = Omit<CampusVoiceEmptyStateProps, 'title' | 'icon' | 'action'> & {
  title?: string;
  /** Mostra o botão "Tentar novamente". */
  onRetry?: () => void;
};

/** Estado de erro com botão para tentar novamente. */
export function CampusVoiceErrorState({
  title = 'Não foi possível carregar',
  description = 'Verifica a tua ligação e tenta novamente.',
  onRetry,
  ...rest
}: CampusVoiceErrorStateProps) {
  return (
    <CampusVoiceEmptyState
      role="alert"
      title={title}
      description={description}
      icon={<ErrorOutlineRounded color="error" />}
      action={onRetry && <CampusVoiceSecondaryBtn onClick={onRetry}>Tentar novamente</CampusVoiceSecondaryBtn>}
      {...rest}
    />
  );
}
