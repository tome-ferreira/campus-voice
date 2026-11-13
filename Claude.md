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
    (main)/            # área do utilizador (com bottom nav): home, sugestões, votações, perfil
    (admin)/admin/     # área de administração (URLs /admin/...): sugestões, votações, utilizadores, perfil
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
- Componentes de apresentação **não vão buscar dados**: recebem tudo por props e comunicam ações por callbacks (`onVote`, `onSubmit`, `onSortChange`, ...). Só as páginas e as **vistas** falam com `services/`.
- **Vistas** (`CampusVoice*View`): páginas partilhadas entre `(main)` e `(admin)`, com `mode: 'user' | 'admin'`. São containers (podem usar services e hooks de `lib/`) e as páginas ficam wrappers finos (`<Suspense><CampusVoiceSuggestionsView mode="admin" /></Suspense>`). Nunca copies uma página de uma área para a outra: cria ou estende uma vista.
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
- Os mocks são registos normalizados, como tabelas (`src/mocks/records.ts`: `authorId`, `parentId`, votos por utilizador). Valores derivados (score, contagens, `commentCount`, estado da votação) são **sempre** calculados nos services, nunca números soltos nos mocks.
- Datas guardadas como ISO strings; a formatação ("Há 2 horas") é feita por `lib/formatRelativeTime.ts`.
- Ações do utilizador (votar, comentar, publicar, guardar voto) e as ações de administração na própria página (apagar comentário/utilizador, mudar papel, aplicar, fechar/reabrir) usam atualização otimista com rollback se o service falhar. Ações que saem da página (apagar sugestão) esperam pelo service com o modal em carregamento.
- Todas as confirmações usam `CampusVoiceModal` (`variant="danger"` para ações destrutivas).
- Estados de carregamento (skeletons), erro e lista vazia existem em todas as páginas com dados.

## Texto e idioma

- Todo o texto da interface em **português de Portugal** ("Utilizador", "Guardar o meu voto", "Terminar sessão").
- Nomes de código (variáveis, props, funções, ficheiros) em inglês, exceto os segmentos de rota, que ficam em português (`/votacoes`, `/sugestoes/nova`).

## Layout

- Mobile-first: estilos base para mobile e adaptações para desktop a partir do breakpoint `md` (≥ 900px). As medidas estão em `src/theme/layout.ts`.
- Mobile: conteúdo num contentor central com `maxWidth` ~480px e bottom navigation fixa no fundo (itens por área, ver "Papéis e área de administração").
- Desktop: navegação lateral fixa (`CampusVoiceSideNav`, com os mesmos itens + a ação principal da área) em vez da bottom nav, conteúdo até ~720px e grelhas de 2 colunas onde fizer sentido (votações, perfil). Ecrãs de autenticação com painel de marca + cartão.
- Em ambas as navegações o item ativo é derivado da rota atual (itens partilhados em `src/lib/navigation.tsx`).
- Acessibilidade: `aria-label` em botões só com ícone, labels visíveis nos inputs e áreas de toque ≥ 44px.

## Papéis e área de administração

- `User.role` é `'user' | 'admin'`. A área de administração vive em `src/app/(admin)/admin/...` (os route groups não mudam o URL): `/admin/sugestoes`, `/admin/sugestoes/[id]`, `/admin/votacoes`, `/admin/votacoes/nova`, `/admin/votacoes/[id]`, `/admin/utilizadores`, `/admin/perfil`, `/admin/perfil/editar`. URLs centralizados em `src/lib/routes.ts` (`ROUTES.user`, `ROUTES.admin`).
- **Login**: admin → `/admin/sugestoes`; utilizador → `/`.
- **Guards** (`CampusVoiceAuthGuard requiredRole`): sem sessão → `/login`; com o papel errado → página inicial do seu papel (utilizador em `/admin/...` → `/`; admin em `(main)` → `/admin/sugestoes`).
- **Bottom nav / navegação lateral**: duas configurações em `src/lib/navigation.tsx`, escolhidas por `CampusVoiceAppShell variant`:
  - utilizador (`USER_NAV`): Início / Votações / Perfil (+ "Nova sugestão" na lateral);
  - admin (`ADMIN_NAV`): Sugestões / Votações / Utilizadores / Perfil (+ "Nova votação" na lateral).
- A administração **modera, não participa**: não publica sugestões, não vota nem comenta (os services rejeitam com `ForbiddenError`).
- **Permissões nos services**: cada função de admin chama `requireAdmin()` e rejeita com `ForbiddenError` (HTTP 403 no backend). A UI esconde as ações, mas a verificação a sério é sempre no service.
- **Conta protegida**: `admin@ipvc.pt` é criada pelo servidor ao arrancar (seed) e tem `isProtected: true`. Não pode ser despromovida nem apagada. Ninguém pode alterar a própria conta (para não se trancar fora). O frontend decide sempre pela flag `isProtected`, **nunca pelo email**.
- **Regras de cascata** (no mock, como no backend):
  - apagar sugestão → apaga os seus comentários (e respostas) e os seus votos;
  - apagar comentário → apaga as respostas descendentes (o `commentCount` é derivado);
  - apagar utilizador → apaga as suas sugestões (com a cascata acima), os seus comentários (com as respostas, mesmo de outros), os seus votos em sugestões e em votações.
- **Sugestão aplicada** (`status: 'applied'`): não aceita votos nem comentários novos; os existentes mantêm-se visíveis.
- **Votações**: o estado é derivado de `closesAt` (fechar = `closesAt` agora; reabrir = nova data futura). **Voto secreto**: nenhum service devolve quem votou em quê, nem à administração; só `voteCount`/`percentage`/`totalVotes` e o `userOptionId` do próprio utilizador. Os registos `PollVote` existem só na camada mock (o "servidor").
- Contas de teste (todas com `password123`): `admin@ipvc.pt` (admin protegido), `helena.brito@ipvc.pt` (admin), `ana.silva@ipvc.pt` (utilizadora).

## Mockups

- Os wireframes de referência estão em `docs/mockups/` (PNG exportado do Balsamiq). Consulta-os quando tiveres dúvidas sobre a estrutura de um ecrã. São wireframes a preto e branco: as cores e as fontes vêm sempre do tema.

## Fluxo de trabalho

- Depois de cada fase: `npm run lint` e `npx tsc --noEmit` sem erros.
- Não instales dependências fora da lista acima sem perguntar.
- Se algo nos mockups for ambíguo, escolhe a opção mais simples, deixa um `// TODO:` e refere-o no resumo final.