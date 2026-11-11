/**
 * Forma como os dados ficam guardados na "base de dados" mock: registos normalizados, como as tabelas do backend.
 * Os campos derivados (autor, score, contagens, voto do utilizador, estado da votação) são calculados nos services.
 */
import type { Comment, Poll, PollOption, Suggestion } from '@/types';

export type SuggestionRecord = Omit<Suggestion, 'author' | 'score' | 'commentCount' | 'userVote'> & {
  authorId: string;
};

export type CommentRecord = Omit<Comment, 'author' | 'replies'> & {
  suggestionId: string;
  /** `null` = comentário de topo. */
  parentId: string | null;
  authorId: string;
};

export type PollRecord = Omit<Poll, 'status' | 'options' | 'totalVotes' | 'userOptionId'> & {
  options: Array<Pick<PollOption, 'id' | 'label'>>;
};
