export type PollStatus = 'open' | 'closed';

export type PollSort = 'closingSoon' | 'newest';

export interface PollOption {
  id: string;
  label: string;
  /** 0–100 */
  percentage: number;
}

export interface Poll {
  id: string;
  title: string;
  description: string;
  /** ISO 8601 */
  openedAt: string;
  /** ISO 8601 */
  closesAt: string;
  status: PollStatus;
  options: PollOption[];
  /** Opção escolhida pelo utilizador atual, ou `null` se ainda não votou. */
  userOptionId: string | null;
}
