import type { Suggestion } from '@/types';
import { daysAgo, hoursAgo, minutesAgo } from './time';
import { userById } from './users';

/** `commentCount` é recalculado pelo service a partir de `mockComments`. */
export const mockSuggestions: Suggestion[] = [
  {
    id: 's1',
    title: 'Mobiliário de jardim',
    body:
      'O espaço verde em frente ao bloco principal é muito usado nos intervalos e à hora de almoço, mas não tem onde nos sentarmos. ' +
      'Proponho a instalação de mesas e bancos de jardim, de preferência com alguma sombra, para que possamos almoçar, estudar ou simplesmente descansar ao ar livre. ' +
      'Nos dias de sol o relvado enche-se de pessoas sentadas no chão, o que mostra bem que há procura. ' +
      'Seria também uma forma de aproveitar melhor um espaço que já existe e tornar o campus mais acolhedor para quem cá passa o dia inteiro.',
    author: userById('u2'),
    createdAt: hoursAgo(2),
    score: 42,
    commentCount: 0,
    userVote: null,
  },
  {
    id: 's2',
    title: 'Wi-Fi na biblioteca',
    body:
      'A rede Wi-Fi na biblioteca está constantemente a falhar, sobretudo no piso de cima e nas horas de maior movimento. ' +
      'Em época de exames é praticamente impossível aceder à plataforma de e-learning ou descarregar materiais. ' +
      'Sugiro que se reforce o número de pontos de acesso e que se reveja a largura de banda disponível neste edifício.',
    author: userById('u3'),
    createdAt: minutesAgo(15),
    score: 35,
    commentCount: 0,
    userVote: 'up',
  },
  {
    id: 's3',
    title: 'Mais tomadas nas salas de aula',
    body:
      'Muitas salas têm apenas duas ou três tomadas, quase sempre longe das mesas. Com cada vez mais aulas a exigir portátil, ' +
      'seria importante instalar calhas com tomadas ao longo das filas ou, pelo menos, extensões fixas.',
    author: userById('u6'),
    createdAt: daysAgo(1),
    score: 28,
    commentCount: 0,
    userVote: null,
  },
  {
    id: 's4',
    title: 'Bebedouros de água filtrada',
    body:
      'Proponho a instalação de bebedouros de água filtrada em cada bloco, com torneira para encher garrafas reutilizáveis. ' +
      'Ajudava a reduzir o consumo de garrafas de plástico no campus.',
    author: userById('u7'),
    createdAt: daysAgo(6),
    score: 23,
    commentCount: 0,
    userVote: null,
  },
  {
    id: 's5',
    title: 'Horário alargado do bar',
    body:
      'O bar fecha às 18h, mas há aulas até às 23h para os estudantes em regime pós-laboral. ' +
      'Seria útil prolongar o horário, nem que fosse com uma oferta mais reduzida.',
    author: userById('u10'),
    createdAt: daysAgo(3),
    score: 19,
    commentCount: 0,
    userVote: 'up',
  },
  {
    id: 's6',
    title: 'Estacionamento coberto para bicicletas',
    body:
      'Cada vez mais pessoas vêm de bicicleta para a escola, mas o único suporte que existe está ao ar livre e já não chega para todas. ' +
      'Um parque coberto e com mais lugares incentivava a mobilidade sustentável.',
    author: userById('u12'),
    createdAt: hoursAgo(5),
    score: 12,
    commentCount: 0,
    userVote: null,
  },
  {
    id: 's7',
    title: 'Micro-ondas na cantina',
    body:
      'Quem traz comida de casa tem apenas dois micro-ondas disponíveis, o que gera filas enormes à hora de almoço. ' +
      'Seria ótimo ter pelo menos mais dois.',
    author: userById('u1'),
    createdAt: daysAgo(2),
    score: 8,
    commentCount: 0,
    userVote: 'up',
  },
  {
    id: 's8',
    title: 'Sinalização das salas no bloco B',
    body:
      'A numeração das salas no bloco B é confusa e quem chega pela primeira vez perde-se com facilidade. ' +
      'Uma planta à entrada e placas nos corredores resolviam o problema.',
    author: userById('u1'),
    createdAt: daysAgo(4),
    score: -2,
    commentCount: 0,
    userVote: null,
  },
];
