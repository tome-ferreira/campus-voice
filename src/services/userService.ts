import type { Suggestion, User } from '@/types';
import { requireCurrentUser, simulateDelay } from './mockStore';
import { suggestionsService } from './suggestionsService';

export const userService = {
  async getCurrentUser(): Promise<User> {
    await simulateDelay();
    return structuredClone(requireCurrentUser());
  },

  async getMySuggestions(): Promise<Suggestion[]> {
    const user = requireCurrentUser();
    return suggestionsService.listByAuthor(user.id);
  },
};
