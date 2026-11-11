'use client';

import BottomNavigation from '@mui/material/BottomNavigation';
import BottomNavigationAction from '@mui/material/BottomNavigationAction';
import Paper from '@mui/material/Paper';
import HomeOutlined from '@mui/icons-material/HomeOutlined';
import HowToVoteOutlined from '@mui/icons-material/HowToVoteOutlined';
import PersonOutlined from '@mui/icons-material/PersonOutlined';
import { usePathname } from 'next/navigation';
import { Suspense, type ReactNode } from 'react';
import { LAYOUT } from '@/theme/layout';

interface NavItem {
  value: string;
  label: string;
  href: string;
  icon: ReactNode;
  /** A rota atual pertence a este item? */
  matches: (pathname: string) => boolean;
}

const NAV_ITEMS: NavItem[] = [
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

/** Navegação inferior fixa. O item ativo é derivado da rota atual. */
export function CampusVoiceBottomNav() {
  // `usePathname()` em rotas dinâmicas só é conhecido em runtime: fica dentro de <Suspense>
  // e, durante o prerender, mostra-se a mesma barra sem item ativo.
  return (
    <Suspense fallback={<BottomNavBar active={null} />}>
      <BottomNavWithActiveRoute />
    </Suspense>
  );
}

function BottomNavWithActiveRoute() {
  const pathname = usePathname();
  const active = NAV_ITEMS.find((item) => item.matches(pathname))?.value ?? null;
  return <BottomNavBar active={active} />;
}

function BottomNavBar({ active }: { active: string | null }) {
  return (
    <Paper
      component="nav"
      aria-label="Navegação principal"
      square
      elevation={0}
      sx={{
        position: 'fixed',
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: (theme) => theme.zIndex.appBar,
        bgcolor: 'background.paper',
        pb: 'env(safe-area-inset-bottom)',
      }}
    >
      <BottomNavigation value={active} showLabels sx={{ maxWidth: LAYOUT.maxWidth, mx: 'auto' }}>
        {NAV_ITEMS.map((item) => (
          <BottomNavigationAction
            key={item.value}
            value={item.value}
            label={item.label}
            icon={item.icon}
            href={item.href}
            aria-current={active === item.value ? 'page' : undefined}
          />
        ))}
      </BottomNavigation>
    </Paper>
  );
}
