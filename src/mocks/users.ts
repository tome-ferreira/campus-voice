import type { User } from '@/types';

const user = (id: string, firstName: string, lastName: string, email: string): User => ({
  id,
  firstName,
  lastName,
  email,
  role: 'user',
  isProtected: false,
});

export const mockUsers: User[] = [
  // Conta de administração criada pelo servidor ao arrancar (seed). É a única protegida.
  {
    id: 'a1',
    firstName: 'Administração',
    lastName: 'ESTG',
    email: 'admin@ipvc.pt',
    role: 'admin',
    isProtected: true,
  },
  { ...user('a2', 'Helena', 'Brito', 'helena.brito@ipvc.pt'), role: 'admin' },
  user('u1', 'Ana', 'Silva', 'ana.silva@ipvc.pt'),
  user('u2', 'Rita', 'Costa', 'rita.costa@ipvc.pt'),
  user('u3', 'João', 'Pereira', 'joao.pereira@ipvc.pt'),
  user('u4', 'Pedro', 'Martins', 'pedro.martins@ipvc.pt'),
  user('u5', 'Inês', 'Fernandes', 'ines.fernandes@ipvc.pt'),
  user('u6', 'Miguel', 'Sousa', 'miguel.sousa@ipvc.pt'),
  user('u7', 'Beatriz', 'Rodrigues', 'beatriz.rodrigues@ipvc.pt'),
  user('u8', 'Carlos', 'Gomes', 'carlos.gomes@ipvc.pt'),
  user('u9', 'Sofia', 'Lopes', 'sofia.lopes@ipvc.pt'),
  user('u10', 'Rui', 'Almeida', 'rui.almeida@ipvc.pt'),
  user('u11', 'Diana', 'Ribeiro', 'diana.ribeiro@ipvc.pt'),
  user('u12', 'Tiago', 'Carvalho', 'tiago.carvalho@ipvc.pt'),
  user('u13', 'Marta', 'Oliveira', 'marta.oliveira@ipvc.pt'),
  user('u14', 'Joana', 'Teixeira', 'joana.teixeira@ipvc.pt'),
  user('u15', 'Luís', 'Moreira', 'luis.moreira@ipvc.pt'),
];

/**
 * Credenciais dos utilizadores mock (só existem no protótipo). Todas as contas usam `password123`.
 * Utilizador de demonstração: ana.silva@ipvc.pt. Administração: admin@ipvc.pt (protegida) e helena.brito@ipvc.pt.
 */
export const mockPasswords: Record<string, string> = Object.fromEntries(
  mockUsers.map((u) => [u.email, 'password123']),
);

/** `userIds(3, 6)` → `['u3', 'u4', 'u5', 'u6']` */
export const userIds = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => `u${from + i}`);
