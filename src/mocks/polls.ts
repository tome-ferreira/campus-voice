import type { Poll } from '@/types';
import { daysAgo, daysFromNow } from './time';

/** `status` é recalculado pelo service a partir de `closesAt`. */
export const mockPolls: Poll[] = [
  {
    id: 'p1',
    title: 'Horário da biblioteca na época de exames',
    description:
      'A Direção da ESTG pretende ajustar o funcionamento da biblioteca durante a próxima época de exames. ' +
      'Escolhe a opção que melhor responde às tuas necessidades. O resultado será tido em conta na decisão final.',
    openedAt: daysAgo(10),
    closesAt: daysFromNow(3),
    status: 'open',
    options: [
      { id: 'p1o1', label: 'Abrir até à meia-noite', percentage: 77 },
      { id: 'p1o2', label: 'Abrir também ao fim de semana', percentage: 13 },
      { id: 'p1o3', label: 'Manter o horário atual', percentage: 10 },
    ],
    userOptionId: null,
  },
  {
    id: 'p2',
    title: 'Novo espaço no bloco C',
    description:
      'Com a conclusão das obras no bloco C, fica disponível uma sala ampla no rés-do-chão. ' +
      'A Direção quer saber como preferes que esse espaço seja utilizado.',
    openedAt: daysAgo(2),
    closesAt: daysFromNow(12),
    status: 'open',
    options: [
      { id: 'p2o1', label: 'Sala de estudo silenciosa', percentage: 45 },
      { id: 'p2o2', label: 'Espaço de trabalho em grupo', percentage: 40 },
      { id: 'p2o3', label: 'Zona de descanso', percentage: 15 },
    ],
    userOptionId: null,
  },
  {
    id: 'p3',
    title: 'Data da Semana Académica',
    description:
      'A Direção, em conjunto com a Associação de Estudantes, pediu à comunidade que escolhesse a data da próxima Semana Académica.',
    openedAt: daysAgo(40),
    closesAt: daysAgo(10),
    status: 'closed',
    options: [
      { id: 'p3o1', label: 'Primeira semana de maio', percentage: 58 },
      { id: 'p3o2', label: 'Última semana de abril', percentage: 30 },
      { id: 'p3o3', label: 'Segunda semana de maio', percentage: 12 },
    ],
    userOptionId: 'p3o1',
  },
];

/** Número total de votos por votação, para recalcular as percentagens quando alguém vota. */
export const mockPollTotals: Record<string, number> = {
  p1: 200,
  p2: 80,
  p3: 150,
};
