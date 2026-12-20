# CampusVoice

CampusVoice é o protótipo web mobile-first da plataforma de participação da comunidade da ESTG/IPVC. Permite publicar sugestões, votar, comentar e participar em votações abertas pela Direção.

Este repositório contém apenas a interface Next.js. Os dados, regras de negócio, validações e textos formatados são fornecidos pela API do projeto [`campus-voice-api`](../campus-voice-api).

## Tecnologias

- Next.js 16 (App Router)
- React 19
- TypeScript
- Material UI e Emotion
- React Hook Form
- Socket.IO Client

## Pré-requisitos

- Node.js 20 ou superior
- npm
- API do CampusVoice em execução
- MongoDB configurado pela API

## Instalação

Na pasta deste projeto:

```bash
npm install
cp .env.example .env.local
```

O ficheiro `.env.local` deve apontar para a API:

```env
NEXT_PUBLIC_API_URL=http://localhost:3001
```

## Executar localmente

Primeiro, arranca a API na pasta `campus-voice-api`:

```bash
npm install
npm start
```

Depois, nesta pasta:

```bash
npm run dev
```

A aplicação fica disponível em [http://localhost:3000](http://localhost:3000) e a API em [http://localhost:3001](http://localhost:3001).

## Utilizadores de teste

| Email | Password | Área |
|---|---|---|
| `ana.silva@ipvc.pt` | `password123` | Utilizador |
| `admin@ipvc.pt` | `password123` | Administração |

Após iniciar sessão, cada utilizador é encaminhado para a sua área correspondente.

## Comandos

| Comando | Função |
|---|---|
| `npm run dev` | Inicia o servidor de desenvolvimento |
| `npm run lint` | Executa o ESLint |
| `npx tsc --noEmit` | Verifica os tipos TypeScript |
| `npm run build` | Cria a versão de produção |
| `npm start` | Serve a versão de produção |

## Estrutura

- `src/app`: rotas, layouts e páginas do App Router
- `src/components`: componentes reutilizáveis com prefixo `CampusVoice`
- `src/services`: cliente HTTP e serviços dos recursos da API
- `src/types`: tipos das respostas da API
- `src/lib`: autenticação, navegação, rotas e utilitários
- `src/theme`: tema MUI, tipografia e tokens de cor

## Rotas principais

| Área | Rotas |
|---|---|
| Utilizador | `/`, `/sugestoes/nova`, `/sugestoes/[id]`, `/votacoes`, `/votacoes/[id]`, `/perfil` |
| Administração | `/admin/sugestoes`, `/admin/votacoes`, `/admin/votacoes/nova`, `/admin/utilizadores`, `/admin/perfil` |

Os detalhes dos endpoints, regras e formatos das respostas estão documentados em [`../campus-voice-api/API.md`](../campus-voice-api/API.md).
