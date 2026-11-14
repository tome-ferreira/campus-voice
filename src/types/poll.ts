export type PollStatus = 'open' | 'closed';

export type PollSort = 'closingSoon' | 'newest';

/** Os campos de resultados só vêm quando podem ser mostrados (contagens só para a administração). */
export interface PollOption {
  id: string;
  label: string;
  percentage?: number;
  /** "45%" */
  percentageLabel?: string;
  voteCount?: number;
  /** "12 votos" */
  voteCountLabel?: string;
  /** Opção mais votada (empates incluídos). */
  isLeading?: boolean;
}

export interface Poll {
  id: string;
  title: string;
  description: string;
  /** ISO 8601 */
  openedAt: string;
  /** "Abriu: 10/10/2026" / "Abre: ..." */
  openedAtLabel: string;
  /** ISO 8601 */
  closesAt: string;
  /** "Fecha: 30/11/2026" / "Fechou: ..." */
  closesAtLabel: string;
  status: PollStatus;
  /** "Aberta" / "Fechada" */
  statusLabel: string;
  /** Opção escolhida pelo utilizador atual, ou `null`. */
  userOptionId: string | null;
  hasVoted: boolean;
  /** Os resultados podem ser mostrados (e vêm nas opções)? */
  resultsVisible: boolean;
  options: PollOption[];
  /** Só para a administração. */
  totalVotes?: number;
  totalVotesLabel?: string;
  canVote: boolean;
  canClose: boolean;
  canReopen: boolean;
}

export interface CreatePollInput {
  title: string;
  description: string;
  /** ISO 8601 (ou vazio: a API devolve o erro) */
  openedAt: string;
  closesAt: string;
  options: string[];
}
