# CampusVoice — regras do projeto

App mobile-first (protótipo web) onde a comunidade da ESTG/IPVC publica sugestões, comenta, vota sugestões (upvote/downvote) e participa em votações abertas pela Direção. Nesta fase é **só frontend**: o backend ainda não existe e vai ser ligado mais tarde.

## Stack

- **Next.js** (App Router) + **TypeScript** (strict)
- **MUI** (`@mui/material`, `@mui/icons-material`) com `@mui/material-nextjs` (`AppRouterCacheProvider`) e Emotion
- **react-hook-form** + **zod** (`@hookform/resolvers`) para formulários e validação
- Sem Tailwind e sem outras bibliotecas de UI. Estilos via tema MUI, `sx` ou `styled()`.
- Antes de usar uma API da MUI, confirma a versão instalada em `package.json` e segue a documentação dessa versão (ex.: a API do `Grid` mudou entre versões).

## Estrutura de pastas

```
src/
  app/
    (auth)/            # páginas sem bottom nav: login, registar, confirmar-email
    (main)/            # páginas com bottom nav: home, sugestões, votações, perfil
    layout.tsx         # providers (AppRouterCacheProvider + ThemeProvider + CssBaseline)
  components/          # TODOS os componentes reutilizáveis, prefixo CampusVoice
  theme/               # theme.ts, tokens.ts (cores), augmentation do tema
  types/               # tipos de domínio (User, Suggestion, Comment, Poll, ...)
  services/            # camada de dados (mock agora, API depois)
  mocks/               # dados falsos usados pelos services
  lib/                 # utilitários (datas relativas, validações zod, etc.)
```

## Componentes

- Todo o componente reutilizável vive em `src/components/` e tem o prefixo **`CampusVoice`**: `CampusVoicePrimaryBtn`, `CampusVoiceVotesSection`, etc.
- Um componente por pasta: `src/components/CampusVoiceX/CampusVoiceX.tsx` + `index.ts`. Existe um barrel `src/components/index.ts`.
- **Reutiliza ao máximo e compõe componentes dentro de componentes.** Antes de escrever JSX numa página, verifica se já existe um componente que sirva. Se um bloco aparece 2+ vezes ou tem lógica própria, passa a componente.
- Componentes que envolvem a MUI devem aceitar e reencaminhar as props do componente base (`...rest`, `sx`) para não perderem flexibilidade.
- Componentes de apresentação **não vão buscar dados**: recebem tudo por props e comunicam ações por callbacks (`onVote`, `onSubmit`, `onSortChange`, ...). Só as páginas falam com `services/`.
- Props tipadas com `type`/`interface` exportados. Nada de `any`.
- Usa `'use client'` só onde é necessário (estado, eventos, hooks).

## Tema e cores

- As cores estão em `src/theme/tokens.ts` e o tema em `src/theme/theme.ts`. **Nunca escrevas hex soltos em componentes**: usa sempre `theme.palette.*` (ou as escalas `ink`/`neutral` acrescentadas ao tema).
- Papéis: `primary` = amarelo (#F2B000), texto em cima do primário = `ink-700`; `secondary` = `ink-700`; fundo da app = `neutral-50`; superfícies/cards = `neutral-0`; texto principal = `ink-700`, texto secundário = `ink-400`; bordas = `neutral-200`.
- Fonte: **Source Sans 3** via `next/font/google`, inspirada na identidade do site do IPVC (que usa Source Sans Pro). Não uses outras fontes.
- Tipografia, raios, sombras e overrides de componentes (`components: { MuiButton: ... }`) são definidos no tema, não repetidos em cada componente.

## Dados e preparação para o backend

- Tipos de domínio em `src/types/`. Os mocks e os services usam exatamente esses tipos.
- Cada recurso tem um service em `src/services/` (`authService`, `suggestionsService`, `commentsService`, `pollsService`, `userService`) com funções **async** que hoje leem de `src/mocks/` com um pequeno atraso simulado. Quando o backend existir, só estes ficheiros mudam: as assinaturas ficam iguais.
- Datas guardadas como ISO strings; a formatação ("Há 2 horas") é feita por `lib/formatRelativeTime.ts`.
- Ações do utilizador (votar, comentar, publicar, guardar voto) usam atualização otimista com rollback se o service falhar.
- Estados de carregamento (skeletons), erro e lista vazia existem em todas as páginas com dados.

## Texto e idioma

- Todo o texto da interface em **português de Portugal** ("Utilizador", "Guardar o meu voto", "Terminar sessão").
- Nomes de código (variáveis, props, funções, ficheiros) em inglês, exceto os segmentos de rota, que ficam em português (`/votacoes`, `/sugestoes/nova`).

## Layout

- Mobile-first: estilos base para mobile e adaptações para desktop a partir do breakpoint `md` (≥ 900px). As medidas estão em `src/theme/layout.ts`.
- Mobile: conteúdo num contentor central com `maxWidth` ~480px e bottom navigation (Início / Votações / Perfil) fixa no fundo.
- Desktop: navegação lateral fixa (`CampusVoiceSideNav`, com os mesmos itens + "Nova sugestão") em vez da bottom nav, conteúdo até ~720px e grelhas de 2 colunas onde fizer sentido (votações, perfil). Ecrãs de autenticação com painel de marca + cartão.
- Em ambas as navegações o item ativo é derivado da rota atual (itens partilhados em `src/lib/navigation.tsx`).
- Acessibilidade: `aria-label` em botões só com ícone, labels visíveis nos inputs e áreas de toque ≥ 44px.

## Mockups

- Os wireframes de referência estão em `docs/mockups/` (PNG exportado do Balsamiq). Consulta-os quando tiveres dúvidas sobre a estrutura de um ecrã. São wireframes a preto e branco: as cores e as fontes vêm sempre do tema.

## Fluxo de trabalho

- Depois de cada fase: `npm run lint` e `npx tsc --noEmit` sem erros.
- Não instales dependências fora da lista acima sem perguntar.
- Se algo nos mockups for ambíguo, escolhe a opção mais simples, deixa um `// TODO:` e refere-o no resumo final.