import type { User } from '@/types';

/** Utilizador de demonstração: ana.silva@ipvc.pt / password123 */
export const DEMO_USER_ID = 'u1';

export const mockUsers: User[] = [
  { id: 'u1', firstName: 'Ana', lastName: 'Silva', email: 'ana.silva@ipvc.pt' },
  { id: 'u2', firstName: 'Rita', lastName: 'Costa', email: 'rita.costa@ipvc.pt' },
  { id: 'u3', firstName: 'João', lastName: 'Pereira', email: 'joao.pereira@ipvc.pt' },
  { id: 'u4', firstName: 'Pedro', lastName: 'Martins', email: 'pedro.martins@ipvc.pt' },
  { id: 'u5', firstName: 'Inês', lastName: 'Fernandes', email: 'ines.fernandes@ipvc.pt' },
  { id: 'u6', firstName: 'Miguel', lastName: 'Sousa', email: 'miguel.sousa@ipvc.pt' },
  { id: 'u7', firstName: 'Beatriz', lastName: 'Rodrigues', email: 'beatriz.rodrigues@ipvc.pt' },
  { id: 'u8', firstName: 'Carlos', lastName: 'Gomes', email: 'carlos.gomes@ipvc.pt' },
  { id: 'u9', firstName: 'Sofia', lastName: 'Lopes', email: 'sofia.lopes@ipvc.pt' },
  { id: 'u10', firstName: 'Rui', lastName: 'Almeida', email: 'rui.almeida@ipvc.pt' },
  { id: 'u11', firstName: 'Diana', lastName: 'Ribeiro', email: 'diana.ribeiro@ipvc.pt' },
  { id: 'u12', firstName: 'Tiago', lastName: 'Carvalho', email: 'tiago.carvalho@ipvc.pt' },
  { id: 'u13', firstName: 'Marta', lastName: 'Oliveira', email: 'marta.oliveira@ipvc.pt' },
  { id: 'u14', firstName: 'Joana', lastName: 'Teixeira', email: 'joana.teixeira@ipvc.pt' },
  { id: 'u15', firstName: 'Luís', lastName: 'Moreira', email: 'luis.moreira@ipvc.pt' },
];

/** Credenciais dos utilizadores mock (só existem no protótipo). */
export const mockPasswords: Record<string, string> = Object.fromEntries(
  mockUsers.map((user) => [user.email, 'password123']),
);

export const userById = (id: string): User => {
  const user = mockUsers.find((u) => u.id === id);
  if (!user) throw new Error(`Mock user ${id} not found`);
  return user;
};
