'use client';

import BottomNavigation from '@mui/material/BottomNavigation';
import BottomNavigationAction from '@mui/material/BottomNavigationAction';
import Paper, { type PaperProps } from '@mui/material/Paper';
import { usePathname } from 'next/navigation';
import { Suspense } from 'react';
import { getActiveNavValue, type NavItem } from '@/lib/navigation';
import { LAYOUT } from '@/theme/layout';

export type CampusVoiceBottomNavProps = Omit<PaperProps, 'children'> & {
  /** Itens da navegação (`USER_NAV.items` ou `ADMIN_NAV.items` em `lib/navigation`). */
  items: NavItem[];
};

/** Navegação inferior fixa (só em mobile; em desktop é a `CampusVoiceSideNav`). O item ativo vem da rota atual. */
export function CampusVoiceBottomNav(props: CampusVoiceBottomNavProps) {
  // `usePathname()` em rotas dinâmicas só é conhecido em runtime: fica dentro de <Suspense>
  // e, durante o prerender, mostra-se a mesma barra sem item ativo.
  return (
    <Suspense fallback={<BottomNavBar active={null} {...props} />}>
      <BottomNavWithActiveRoute {...props} />
    </Suspense>
  );
}

function BottomNavWithActiveRoute(props: CampusVoiceBottomNavProps) {
  return <BottomNavBar active={getActiveNavValue(props.items, usePathname())} {...props} />;
}

function BottomNavBar({ active, items, sx, ...rest }: CampusVoiceBottomNavProps & { active: string | null }) {
  return (
    <Paper
      component="nav"
      aria-label="Navegação principal"
      square
      elevation={0}
      sx={[
        {
          display: { md: 'none' },
          position: 'fixed',
          left: 0,
          right: 0,
          bottom: 0,
          zIndex: (theme) => theme.zIndex.appBar,
          bgcolor: 'background.paper',
          pb: 'env(safe-area-inset-bottom)',
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
      {...rest}
    >
      <BottomNavigation value={active} showLabels sx={{ maxWidth: LAYOUT.maxWidth, mx: 'auto' }}>
        {items.map((item) => (
          <BottomNavigationAction
            key={item.value}
            value={item.value}
            label={item.label}
            icon={item.icon}
            href={item.href}
            aria-current={active === item.value ? 'page' : undefined}
            sx={{ px: 0.5 }}
          />
        ))}
      </BottomNavigation>
    </Paper>
  );
}
