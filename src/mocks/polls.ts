import type { PollVote } from '@/types';
import type { PollRecord } from './records';
import { daysAgo, daysFromNow } from './time';
import { userIds } from './users';

/** O estado (aberta/fechada) é derivado de `closesAt` e as contagens dos `PollVote`. */
export const mockPolls: PollRecord[] = [
  {
    id: 'p1',
    title: 'Horário da biblioteca na época de exames',
    description:
      'A Direção da ESTG pretende ajustar o funcionamento da biblioteca durante a próxima época de exames. ' +
      'Escolhe a opção que melhor responde às tuas necessidades. O resultado será tido em conta na decisão final.',
    openedAt: daysAgo(10),
    closesAt: daysFromNow(3),
    options: [
      { id: 'p1o1', label: 'Abrir até à meia-noite' },
      { id: 'p1o2', label: 'Abrir também ao fim de semana' },
      { id: 'p1o3', label: 'Manter o horário atual' },
    ],
  },
  {
    id: 'p2',
    title: 'Novo espaço no bloco C',
    description:
      'Com a conclusão das obras no bloco C, fica disponível uma sala ampla no rés-do-chão. ' +
      'A Direção quer saber como preferes que esse espaço seja utilizado.',
    openedAt: daysAgo(2),
    closesAt: daysFromNow(12),
    options: [
      { id: 'p2o1', label: 'Sala de estudo silenciosa' },
      { id: 'p2o2', label: 'Espaço de trabalho em grupo' },
      { id: 'p2o3', label: 'Zona de descanso' },
    ],
  },
  {
    id: 'p3',
    title: 'Data da Semana Académica',
    description:
      'A Direção, em conjunto com a Associação de Estudantes, pediu à comunidade que escolhesse a data da próxima Semana Académica.',
    openedAt: daysAgo(40),
    closesAt: daysAgo(10),
    options: [
      { id: 'p3o1', label: 'Primeira semana de maio' },
      { id: 'p3o2', label: 'Última semana de abril' },
      { id: 'p3o3', label: 'Segunda semana de maio' },
    ],
  },
];

const votes = (pollId: string, byOption: Record<string, string[]>): PollVote[] =>
  Object.entries(byOption).flatMap(([optionId, users]) => users.map((userId) => ({ userId, pollId, optionId })));

/** Votos secretos: só a camada mock (o "servidor") sabe quem votou em quê. */
export const mockPollVotes: PollVote[] = [
  ...votes('p1', { p1o1: userIds(2, 10), p1o2: userIds(11, 13), p1o3: userIds(14, 15) }),
  ...votes('p2', { p2o1: userIds(3, 7), p2o2: userIds(8, 11), p2o3: ['u12'] }),
  ...votes('p3', { p3o1: ['u1', ...userIds(2, 7)], p3o2: userIds(8, 11), p3o3: userIds(12, 13) }),
];
