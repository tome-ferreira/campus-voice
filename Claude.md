# CampusVoice — regras do projeto

App mobile-first (protótipo web) onde a comunidade da ESTG/IPVC publica sugestões, comenta, vota sugestões (upvote/downvote) e participa em votações abertas pela Direção. A app é **só a camada de apresentação**: todos os dados, cálculos, regras, validações e textos formatados vêm da API em `../campus-voice-api` (contrato em `../campus-voice-api/API.md`).

## Stack

- **Next.js** (App Router) + **TypeScript** (strict)
- **MUI** (`@mui/material`, `@mui/icons-material`) com `@mui/material-nextjs` (`AppRouterCacheProvider`) e Emotion
- **react-hook-form** só para o estado dos formulários (a validação é da API; sem zod)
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
  services/            # cliente HTTP (apiClient.ts), sessão e um service por recurso
  lib/                 # hooks e utilitários de UI (rotas, navegação, erros de formulário, datetime-local)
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

## Dados e API

- **A app não tem lógica de negócio nem formatação.** Não calcula scores, contagens ou percentagens, não decide permissões, não formata datas ("Há 2 horas", "10/10/2026") e não valida regras. Tudo isso vem da API.
- Não há mocks. Os dados vêm só da API, através de `src/services/`:
  - `apiClient.ts`: `fetch` com base em `NEXT_PUBLIC_API_URL` (ver `.env.example`), junta o token `Bearer`, converte os erros em `ApiError` (`status`, `message`, `errors`). Num `401` com sessão, limpa a sessão e o guard manda para `/login`;
  - `session.ts`: guarda só o token e o utilizador devolvido pela API (login ou `/auth/me`) em `localStorage`;
  - um service por recurso (`authService`, `suggestionsService`, `commentsService`, `pollsService`, `userService`).
- Os tipos em `src/types/` refletem as respostas da API, incluindo os campos `*Label` e as flags `can*`. Os componentes mostram esses campos diretamente.
- **Ações disponíveis** em cada item: decididas pelas flags `can*` da API (`canVote`, `canComment`, `canReply`, `canDelete`, `canMarkApplied`, `canClose`, `canReopen`, `canChangeRole`). O `role` só escolhe a área (`(main)` ou `(admin)`).
- **Depois de cada ação** (votar, comentar, apagar, aplicar, fechar, reabrir, mudar papel) o ecrã é atualizado com o objeto devolvido pela API (sem atualizações otimistas nem recálculos). Enquanto o pedido corre, os botões ficam em carregamento/desativados.
- **Formulários**: react-hook-form para o estado; os erros de validação da API (`400 { errors }`) aparecem no campo certo com `applyApiFieldErrors` (`lib/formErrors.ts`). No cliente fica só o mínimo de UX (ex.: botão desativado com o título vazio).
- **Funcionalidades ainda não disponíveis** (ex.: alterar password): os ecrãs existem e mostram num `Alert` a mensagem do `501` devolvida pela API (`apiAlert`).
- **Confirmação de email e recuperação de password** dependem do servidor enviar emails: a app lê `GET /auth/options` (`useAuthOptions` / `useRequireAuthOption` em `lib/authOptions.ts`). Sem confirmação, o registo vai para o login (com a mensagem da API) em vez de `/confirmar-email`; sem recuperação, o link do login não aparece e as páginas `/recuperar-password/*` mandam para `/login`. Não há variável de ambiente na app para isto.
- `lib/dateTime.ts` só converte o valor de `<input type="datetime-local">` (hora local do browser) para ISO e vice-versa; as regras sobre as datas são da API.
- Todas as confirmações usam `CampusVoiceModal` (`variant="danger"` para ações destrutivas). Os textos que dependem de dados (ex.: "Vão ser apagadas também as 5 respostas…") vêm da API (`deleteConfirmText`).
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
- A administração **modera, não participa**: não publica sugestões, não vota nem comenta (a API responde `403`).
- **Permissões**: verificadas sempre na API. A UI só mostra ou esconde ações conforme as flags `can*`.
- **Conta protegida**: `admin@ipvc.pt` (`isProtected: true`) e a própria conta não podem ser alteradas; a API devolve `canChangeRole`/`canDelete` a `false` e o `lockReason` que a lista mostra.
- Regras de negócio (cascatas, sugestão aplicada, votações, voto secreto): ver `../campus-voice-api/API.md`. A app não as implementa.
- Contas de teste: `ana.silva@ipvc.pt` (utilizadora) e `admin@ipvc.pt` (admin protegido), ambas com `password123`. São as únicas que fazem login nesta fase.

## Mockups

- Os wireframes de referência estão em `docs/mockups/` (PNG exportado do Balsamiq). Consulta-os quando tiveres dúvidas sobre a estrutura de um ecrã. São wireframes a preto e branco: as cores e as fontes vêm sempre do tema.

## Fluxo de trabalho

- Depois de cada fase: `npm run lint`, `npx tsc --noEmit` e `npm run build` sem erros.
- Para correr: a API em `../campus-voice-api` (`npm start`, porta 3001) e a app (`npm run dev`, porta 3000) com `.env.local` copiado de `.env.example`.
- Se a app precisar de um valor calculado ou formatado que a API não devolve, acrescenta-o na API (e em `API.md`), não na app.
- Não instales dependências fora da lista acima sem perguntar.
- Se algo nos mockups for ambíguo, escolhe a opção mais simples, deixa um `// TODO:` e refere-o no resumo final.