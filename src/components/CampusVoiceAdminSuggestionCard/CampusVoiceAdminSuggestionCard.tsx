import { CampusVoiceScore } from '../CampusVoiceScore';
import { CampusVoiceSuggestionCardBase, type CampusVoiceSuggestionCardBaseProps } from '../CampusVoiceSuggestionCardBase';

export type CampusVoiceAdminSuggestionCardProps = Omit<CampusVoiceSuggestionCardBaseProps, 'votes'> & {
  scoreLabel: string;
};

/** Card de sugestão da administração: só a pontuação, sem botões de voto. */
export function CampusVoiceAdminSuggestionCard({ scoreLabel, ...rest }: CampusVoiceAdminSuggestionCardProps) {
  return (
    <CampusVoiceSuggestionCardBase votes={<CampusVoiceScore scoreLabel={scoreLabel} size="small" sx={{ pt: 0.5 }} />} {...rest} />
  );
}
