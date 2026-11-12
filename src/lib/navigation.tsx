import AddRounded from '@mui/icons-material/AddRounded';
import GroupOutlined from '@mui/icons-material/GroupOutlined';
import HomeOutlined from '@mui/icons-material/HomeOutlined';
import HowToVoteOutlined from '@mui/icons-material/HowToVoteOutlined';
import LightbulbOutlined from '@mui/icons-material/LightbulbOutlined';
import PersonOutlined from '@mui/icons-material/PersonOutlined';
import type { ReactNode } from 'react';
import { ROUTES, type AppArea } from './routes';

export interface NavItem {
  value: string;
  label: string;
  href: string;
  icon: ReactNode;
  /** A rota atual pertence a este item? */
  matches: (pathname: string) => boolean;
}

export interface NavAction {
  label: string;
  href: string;
  icon: ReactNode;
}

export interface NavConfig {
  items: NavItem[];
  /** Destino do logo na navegação lateral. */
  homeHref: string;
  /** Botão de destaque na navegação lateral (ex.: "Nova sugestão"). */
  primaryAction?: NavAction;
  /** Etiqueta da área por baixo do logo (ex.: "Administração"). */
  areaLabel?: string;
}

const startsWith = (prefix: string) => (pathname: string) => pathname.startsWith(prefix);

/** Utilizador: Início / Votações / Perfil (+ "Nova sugestão" na navegação lateral). */
export const USER_NAV: NavConfig = {
  homeHref: ROUTES.user.home,
  primaryAction: { label: 'Nova sugestão', href: ROUTES.user.newSuggestion, icon: <AddRounded /> },
  items: [
    {
      value: 'home',
      label: 'Início',
      href: ROUTES.user.home,
      icon: <HomeOutlined />,
      matches: (p) => p === '/' || p.startsWith('/sugestoes'),
    },
    { value: 'polls', label: 'Votações', href: ROUTES.user.polls, icon: <HowToVoteOutlined />, matches: startsWith('/votacoes') },
    { value: 'profile', label: 'Perfil', href: ROUTES.user.profile, icon: <PersonOutlined />, matches: startsWith('/perfil') },
  ],
};

/** Administração: Sugestões / Votações / Utilizadores / Perfil (+ "Nova votação" na navegação lateral). */
export const ADMIN_NAV: NavConfig = {
  homeHref: ROUTES.admin.home,
  areaLabel: 'Administração',
  primaryAction: { label: 'Nova votação', href: ROUTES.admin.newPoll, icon: <AddRounded /> },
  items: [
    {
      value: 'suggestions',
      label: 'Sugestões',
      href: ROUTES.admin.suggestions,
      icon: <LightbulbOutlined />,
      matches: startsWith(ROUTES.admin.suggestions),
    },
    {
      value: 'polls',
      label: 'Votações',
      href: ROUTES.admin.polls,
      icon: <HowToVoteOutlined />,
      matches: startsWith(ROUTES.admin.polls),
    },
    {
      value: 'users',
      label: 'Utilizadores',
      href: ROUTES.admin.users,
      icon: <GroupOutlined />,
      matches: startsWith(ROUTES.admin.users),
    },
    {
      value: 'profile',
      label: 'Perfil',
      href: ROUTES.admin.profile,
      icon: <PersonOutlined />,
      matches: startsWith(ROUTES.admin.profile),
    },
  ],
};

export const NAV_CONFIGS: Record<AppArea, NavConfig> = { user: USER_NAV, admin: ADMIN_NAV };

export const getActiveNavValue = (items: NavItem[], pathname: string) =>
  items.find((item) => item.matches(pathname))?.value ?? null;
