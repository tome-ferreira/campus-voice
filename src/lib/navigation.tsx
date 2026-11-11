import HomeOutlined from '@mui/icons-material/HomeOutlined';
import HowToVoteOutlined from '@mui/icons-material/HowToVoteOutlined';
import PersonOutlined from '@mui/icons-material/PersonOutlined';
import type { ReactNode } from 'react';

export interface NavItem {
  value: string;
  label: string;
  href: string;
  icon: ReactNode;
  /** A rota atual pertence a este item? */
  matches: (pathname: string) => boolean;
}

/** Itens da navegação principal (bottom nav em mobile, barra lateral em desktop). */
export const NAV_ITEMS: NavItem[] = [
  {
    value: 'home',
    label: 'Início',
    href: '/',
    icon: <HomeOutlined />,
    matches: (p) => p === '/' || p.startsWith('/sugestoes'),
  },
  {
    value: 'polls',
    label: 'Votações',
    href: '/votacoes',
    icon: <HowToVoteOutlined />,
    matches: (p) => p.startsWith('/votacoes'),
  },
  {
    value: 'profile',
    label: 'Perfil',
    href: '/perfil',
    icon: <PersonOutlined />,
    matches: (p) => p.startsWith('/perfil'),
  },
];

export const getActiveNavValue = (pathname: string) =>
  NAV_ITEMS.find((item) => item.matches(pathname))?.value ?? null;
