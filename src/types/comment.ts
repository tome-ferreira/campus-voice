import type { User } from './user';

export interface Comment {
  id: string;
  author: User;
  body: string;
  /** ISO 8601 */
  createdAt: string;
  replies: Comment[];
}
