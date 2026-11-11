import type { VoteValue } from '@/types';
import {
  CampusVoiceSuggestionCardBase,
  aboveCardOverlay,
  type CampusVoiceSuggestionCardBaseProps,
} from '../CampusVoiceSuggestionCardBase';
import { CampusVoiceVotesSection } from '../CampusVoiceVotesSection';

export type CampusVoiceSuggestionCardProps = Omit<CampusVoiceSuggestionCardBaseProps, 'votes' | 'id'> & {
  id: string;
  scoreLabel: string;
  userVote: VoteValue;
  onVote: (id: string, value: VoteValue) => void;
  /** Flag `canVote` da API. */
  canVote: boolean;
  /** Porque não se pode votar (vem da API). */
  votesDisabledReason?: string | null;
  /** Há um voto a ser guardado. */
  pending?: boolean;
};

/** Card de sugestão do utilizador: votos interativos quando a API o permite. */
export function CampusVoiceSuggestionCard({
  id,
  scoreLabel,
  userVote,
  onVote,
  canVote,
  votesDisabledReason,
  pending = false,
  ...rest
}: CampusVoiceSuggestionCardProps) {
  return (
    <CampusVoiceSuggestionCardBase
      votes={
        <CampusVoiceVotesSection
          scoreLabel={scoreLabel}
          userVote={userVote}
          onVote={(value) => onVote(id, value)}
          size="small"
          disabled={!canVote || pending}
          disabledReason={votesDisabledReason}
          sx={aboveCardOverlay}
        />
      }
      {...rest}
    />
  );
}
