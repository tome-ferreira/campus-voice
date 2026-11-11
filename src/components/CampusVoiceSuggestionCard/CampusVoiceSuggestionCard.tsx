import type { VoteValue } from '@/types';
import {
  CampusVoiceSuggestionCardBase,
  aboveCardOverlay,
  type CampusVoiceSuggestionCardBaseProps,
} from '../CampusVoiceSuggestionCardBase';
import { APPLIED_VOTES_REASON, CampusVoiceVotesSection } from '../CampusVoiceVotesSection';

export type CampusVoiceSuggestionCardProps = Omit<CampusVoiceSuggestionCardBaseProps, 'votes' | 'id'> & {
  id: string;
  score: number;
  userVote: VoteValue;
  onVote: (id: string, value: VoteValue) => void;
  voteDisabled?: boolean;
};

/** Card de sugestão do utilizador: votos interativos (desativados se a sugestão estiver aplicada). */
export function CampusVoiceSuggestionCard({
  id,
  score,
  userVote,
  onVote,
  voteDisabled = false,
  status,
  ...rest
}: CampusVoiceSuggestionCardProps) {
  const applied = status === 'applied';
  return (
    <CampusVoiceSuggestionCardBase
      status={status}
      votes={
        <CampusVoiceVotesSection
          score={score}
          userVote={userVote}
          onVote={(value) => onVote(id, value)}
          size="small"
          disabled={voteDisabled || applied}
          disabledReason={applied ? APPLIED_VOTES_REASON : undefined}
          sx={aboveCardOverlay}
        />
      }
      {...rest}
    />
  );
}
