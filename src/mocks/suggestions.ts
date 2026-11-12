import type { SuggestionVote } from '@/types';
import type { SuggestionRecord } from './records';
import { daysAgo, hoursAgo, minutesAgo } from './time';
import { userIds } from './users';

const open = { status: 'open', appliedAt: null } as const;

export const mockSuggestions: SuggestionRecord[] = [
  {
    id: 's1',
    title: 'Mobiliário de jardim',
    body:
      'O espaço verde em frente ao bloco principal é muito usado nos intervalos e à hora de almoço, mas não tem onde nos sentarmos. ' +
      'Proponho a instalação de mesas e bancos de jardim, de preferência com alguma sombra, para que possamos almoçar, estudar ou simplesmente descansar ao ar livre. ' +
      'Nos dias de sol o relvado enche-se de pessoas sentadas no chão, o que mostra bem que há procura. ' +
      'Seria também uma forma de aproveitar melhor um espaço que já existe e tornar o campus mais acolhedor para quem cá passa o dia inteiro.',
    authorId: 'u2',
    createdAt: hoursAgo(2),
    ...open,
  },
  {
    id: 's2',
    title: 'Wi-Fi na biblioteca',
    body:
      'A rede Wi-Fi na biblioteca está constantemente a falhar, sobretudo no piso de cima e nas horas de maior movimento. ' +
      'Em época de exames é praticamente impossível aceder à plataforma de e-learning ou descarregar materiais. ' +
      'Sugiro que se reforce o número de pontos de acesso e que se reveja a largura de banda disponível neste edifício.',
    authorId: 'u3',
    createdAt: minutesAgo(15),
    ...open,
  },
  {
    id: 's3',
    title: 'Mais tomadas nas salas de aula',
    body:
      'Muitas salas têm apenas duas ou três tomadas, quase sempre longe das mesas. Com cada vez mais aulas a exigir portátil, ' +
      'seria importante instalar calhas com tomadas ao longo das filas ou, pelo menos, extensões fixas.',
    authorId: 'u6',
    createdAt: daysAgo(1),
    ...open,
  },
  {
    id: 's4',
    title: 'Bebedouros de água filtrada',
    body:
      'Proponho a instalação de bebedouros de água filtrada em cada bloco, com torneira para encher garrafas reutilizáveis. ' +
      'Ajudava a reduzir o consumo de garrafas de plástico no campus.',
    authorId: 'u7',
    createdAt: daysAgo(6),
    status: 'applied',
    appliedAt: daysAgo(1),
  },
  {
    id: 's5',
    title: 'Horário alargado do bar',
    body:
      'O bar fecha às 18h, mas há aulas até às 23h para os estudantes em regime pós-laboral. ' +
      'Seria útil prolongar o horário, nem que fosse com uma oferta mais reduzida.',
    authorId: 'u10',
    createdAt: daysAgo(3),
    ...open,
  },
  {
    id: 's6',
    title: 'Estacionamento coberto para bicicletas',
    body:
      'Cada vez mais pessoas vêm de bicicleta para a escola, mas o único suporte que existe está ao ar livre e já não chega para todas. ' +
      'Um parque coberto e com mais lugares incentivava a mobilidade sustentável.',
    authorId: 'u12',
    createdAt: hoursAgo(5),
    ...open,
  },
  {
    id: 's7',
    title: 'Micro-ondas na cantina',
    body:
      'Quem traz comida de casa tem apenas dois micro-ondas disponíveis, o que gera filas enormes à hora de almoço. ' +
      'Seria ótimo ter pelo menos mais dois.',
    authorId: 'u1',
    createdAt: daysAgo(2),
    ...open,
  },
  {
    id: 's8',
    title: 'Sinalização das salas no bloco B',
    body:
      'A numeração das salas no bloco B é confusa e quem chega pela primeira vez perde-se com facilidade. ' +
      'Uma planta à entrada e placas nos corredores resolviam o problema.',
    authorId: 'u1',
    createdAt: daysAgo(4),
    ...open,
  },
];

const votes = (suggestionId: string, up: string[], down: string[] = []): SuggestionVote[] => [
  ...up.map((userId) => ({ userId, suggestionId, value: 'up' as const })),
  ...down.map((userId) => ({ userId, suggestionId, value: 'down' as const })),
];

/** Votos por utilizador. O `score` de cada sugestão é calculado a partir daqui. */
export const mockSuggestionVotes: SuggestionVote[] = [
  ...votes('s1', userIds(2, 15)),
  ...votes('s2', ['u1', ...userIds(3, 12)], ['u13']),
  ...votes('s3', userIds(4, 11), ['u14']),
  ...votes('s4', userIds(5, 10)),
  ...votes('s5', ['u1', 'u2', 'u3', 'u4', 'u11']),
  ...votes('s6', ['u12', 'u13', 'u14']),
  ...votes('s7', ['u1', 'u8']),
  ...votes('s8', ['u3'], ['u4', 'u5', 'u6']),
];
