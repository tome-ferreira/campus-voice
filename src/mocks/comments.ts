import type { CommentRecord } from './records';
import { daysAgo, hoursAgo, minutesAgo } from './time';

interface CommentNode {
  id: string;
  authorId: string;
  body: string;
  createdAt: string;
  replies: CommentNode[];
}

const c = (id: string, authorId: string, body: string, createdAt: string, replies: CommentNode[] = []): CommentNode => ({
  id,
  authorId,
  body,
  createdAt,
  replies,
});

/** Árvores de comentários por sugestão (mais fáceis de ler), convertidas em registos planos com `parentId`. */
const trees: Record<string, CommentNode[]> = {
  // "Mobiliário de jardim": 21 comentários no total
  s1: [
    c('c1', 'u4', 'Concordo totalmente! No verão é impossível estar lá fora sem ter onde nos sentarmos.', minutesAgo(110), [
      c('c2', 'u5', 'E se tivessem guarda-sóis melhor ainda.', minutesAgo(100), [
        c('c3', 'u4', 'Ou árvores, que dão sombra e não se estragam com o vento.', minutesAgo(95), [
          c('c4', 'u6', 'As árvores demoram anos a crescer, os guarda-sóis eram uma solução mais rápida.', minutesAgo(90), [
            c('c5', 'u5', 'Pode fazer-se as duas coisas: guarda-sóis agora e árvores a pensar no futuro.', minutesAgo(85)),
          ]),
        ]),
      ]),
      c('c6', 'u7', 'Também acho, e com tomadas para carregar o portátil seria perfeito.', minutesAgo(80)),
    ]),
    c('c7', 'u8', 'Boa ideia, mas é preciso pensar na manutenção. As mesas de madeira estragam-se depressa com a chuva.', minutesAgo(75), [
      c('c8', 'u9', 'Há mobiliário de exterior em alumínio que aguenta bem o tempo.', minutesAgo(70)),
      c('c9', 'u2', 'Sim, a ideia seria usar materiais próprios para o exterior.', minutesAgo(65), [
        c('c10', 'u8', 'Assim já faz mais sentido, conta com o meu voto.', minutesAgo(60)),
      ]),
    ]),
    c('c11', 'u10', 'Era ótimo para quem almoça marmita e não arranja lugar na cantina.', minutesAgo(55)),
    c('c12', 'u11', 'Podia ser um projeto da associação de estudantes em conjunto com a Direção.', minutesAgo(50), [
      c('c13', 'u3', 'A AE já falou disto numa reunião no ano passado, vale a pena insistir.', minutesAgo(45)),
    ]),
    c('c14', 'u12', 'Não esquecer as pessoas com mobilidade reduzida: as mesas têm de ser acessíveis.', minutesAgo(40), [
      c('c15', 'u2', 'Muito bem lembrado, vou acrescentar isso à proposta.', minutesAgo(35)),
    ]),
    c('c16', 'u13', 'Apoio! Ficava um espaço muito mais agradável.', minutesAgo(30)),
    c('c17', 'u14', 'E umas papeleiras de reciclagem ao lado das mesas, para não ficar lixo no relvado.', minutesAgo(25), [
      c('c18', 'u15', 'Concordo, hoje em dia não há nenhuma naquela zona.', minutesAgo(20)),
      c('c19', 'u9', 'Sim, e com separação de resíduos.', minutesAgo(18)),
    ]),
    c('c20', 'u6', 'Quanto custaria algo assim? Seria bom ter uma estimativa.', minutesAgo(12)),
    c('c21', 'u15', 'Votado! Espero que avance antes da primavera.', minutesAgo(5)),
  ],
  // "Wi-Fi na biblioteca"
  s2: [
    c('c22', 'u5', 'No piso 1 então nem se fala, é preciso ir para o corredor para ter rede.', minutesAgo(12), [
      c('c23', 'u3', 'Exatamente, é lá que acontece mais.', minutesAgo(10)),
    ]),
    c('c24', 'u13', 'Já reportei aos serviços informáticos, mas ainda não houve resposta.', minutesAgo(8)),
  ],
  s3: [
    c('c25', 'u14', 'Nas salas do bloco C há muito poucas, concordo.', hoursAgo(20)),
    c('c26', 'u4', 'Pelo menos uma por mesa resolvia.', hoursAgo(18)),
  ],
  // "Bebedouros de água filtrada" (já aplicada)
  s4: [
    c('c29', 'u9', 'Excelente ideia, uso sempre garrafa reutilizável.', daysAgo(5), [
      c('c30', 'u7', 'Obrigada pelo apoio! Seria ótimo começar pelo bloco A.', daysAgo(4)),
    ]),
  ],
  s5: [c('c27', 'u11', 'Faz muita falta para quem está no pós-laboral.', daysAgo(2))],
  s7: [c('c28', 'u8', 'As filas à hora de almoço são enormes, apoio.', daysAgo(1))],
};

const flatten = (suggestionId: string, nodes: CommentNode[], parentId: string | null): CommentRecord[] =>
  nodes.flatMap(({ replies, ...node }) => [
    { ...node, suggestionId, parentId },
    ...flatten(suggestionId, replies, node.id),
  ]);

export const mockComments: CommentRecord[] = Object.entries(trees).flatMap(([suggestionId, nodes]) =>
  flatten(suggestionId, nodes, null),
);
