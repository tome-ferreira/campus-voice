import type { NotificationTarget, UserRole } from '@/types';

/** Área da app: a do utilizador comum, em `(main)`, ou a de administração, em `(admin)/admin`. */
export type AppArea = UserRole;

/** URLs de cada área. Os route groups não mudam o URL: a administração vive em `/admin/...`. */
export const ROUTES = {
  user: {
    home: '/',
    suggestions: '/',
    suggestion: (id: string) => `/sugestoes/${id}`,
    newSuggestion: '/sugestoes/nova',
    polls: '/votacoes',
    poll: (id: string) => `/votacoes/${id}`,
    profile: '/perfil',
    editProfile: '/perfil/editar',
    notifications: '/notificacoes',
  },
  admin: {
    home: '/admin/sugestoes',
    suggestions: '/admin/sugestoes',
    suggestion: (id: string) => `/admin/sugestoes/${id}`,
    polls: '/admin/votacoes',
    poll: (id: string) => `/admin/votacoes/${id}`,
    newPoll: '/admin/votacoes/nova',
    users: '/admin/utilizadores',
    profile: '/admin/perfil',
    editProfile: '/admin/perfil/editar',
    notifications: '/admin/notificacoes',
  },
} as const;

/** Página para onde leva uma notificação, na área de quem a vê (`null` se não houver nada para abrir). */
export const notificationHref = (target: NotificationTarget | null, area: AppArea) => {
  if (!target) return null;
  return target.type === 'poll' ? ROUTES[area].poll(target.id) : ROUTES[area].suggestion(target.id);
};

/** Query string com que o detalhe da administração volta à lista depois de apagar uma sugestão (mostra o Snackbar). */
export const SUGGESTION_DELETED_PARAM = 'deleted';

/** Para onde vai cada papel depois do login (e quando abre a área do outro papel). */
export const homeHrefForRole = (role: UserRole) => ROUTES[role].home;
