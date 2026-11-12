import { CampusVoiceScore } from '../CampusVoiceScore';
import { CampusVoiceSuggestionCardBase, type CampusVoiceSuggestionCardBaseProps } from '../CampusVoiceSuggestionCardBase';

export type CampusVoiceAdminSuggestionCardProps = Omit<CampusVoiceSuggestionCardBaseProps, 'votes'> & {
  score: number;
};

/** Card de sugestão da administração: só a pontuação, sem botões de voto. */
export function CampusVoiceAdminSuggestionCard({ score, ...rest }: CampusVoiceAdminSuggestionCardProps) {
  return <CampusVoiceSuggestionCardBase votes={<CampusVoiceScore score={score} size="small" sx={{ pt: 0.5 }} />} {...rest} />;
}
