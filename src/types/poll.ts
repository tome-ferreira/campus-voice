export type PollStatus = 'open' | 'closed';

export type PollSort = 'closingSoon' | 'newest';

export interface PollOption {
  id: string;
  label: string;
  /** Número de votos nesta opção (só a contagem agregada: o voto é secreto). */
  voteCount: number;
  /** 0–100 */
  percentage: number;
}

export interface Poll {
  id: string;
  title: string;
  description: string;
  /** ISO 8601 */
  openedAt: string;
  /** ISO 8601. Fechar mais cedo = `closesAt` passa a ser agora; reabrir = nova data futura. */
  closesAt: string;
  /** Derivado das datas: `now >= closesAt ? 'closed' : 'open'`. */
  status: PollStatus;
  options: PollOption[];
  totalVotes: number;
  /** Opção escolhida pelo utilizador atual, ou `null` se ainda não votou. Nunca há dados sobre os votos dos outros. */
  userOptionId: string | null;
}

/**
 * Voto de um utilizador numa votação. Existe só do lado do servidor (no protótipo, dentro da camada mock):
 * o voto é secreto e nenhum service devolve quem votou em quê.
 */
export interface PollVote {
  userId: string;
  pollId: string;
  optionId: string;
}

export interface CreatePollInput {
  title: string;
  description: string;
  /** ISO 8601 */
  openedAt: string;
  /** ISO 8601, depois de `openedAt` e no futuro. */
  closesAt: string;
  /** Labels das opções (2 a 10, sem vazias nem repetidas). */
  options: string[];
}
