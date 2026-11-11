'use client';

import BottomNavigation from '@mui/material/BottomNavigation';
import BottomNavigationAction from '@mui/material/BottomNavigationAction';
import Paper from '@mui/material/Paper';
import { usePathname } from 'next/navigation';
import { Suspense } from 'react';
import { NAV_ITEMS, getActiveNavValue } from '@/lib/navigation';
import { LAYOUT } from '@/theme/layout';

/** Navegação inferior fixa (só em mobile; em desktop é a `CampusVoiceSideNav`). O item ativo vem da rota atual. */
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
  return <BottomNavBar active={getActiveNavValue(usePathname())} />;
}

function BottomNavBar({ active }: { active: string | null }) {
  return (
    <Paper
      component="nav"
      aria-label="Navegação principal"
      square
      elevation={0}
      sx={{
        display: { md: 'none' },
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
