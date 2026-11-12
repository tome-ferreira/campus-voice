'use client';

import NextLink from 'next/link';
import Box from '@mui/material/Box';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Typography from '@mui/material/Typography';
import { usePathname } from 'next/navigation';
import { Suspense } from 'react';
import { getActiveNavValue, type NavConfig } from '@/lib/navigation';
import { LAYOUT } from '@/theme/layout';
import { CampusVoiceLogo } from '../CampusVoiceLogo';
import { CampusVoicePrimaryBtn } from '../CampusVoicePrimaryBtn';

export type CampusVoiceSideNavProps = NavConfig;

/** Navegação lateral fixa (só em desktop, `md`+). Mesmos itens da bottom nav, mais a ação principal. */
export function CampusVoiceSideNav(props: CampusVoiceSideNavProps) {
  return (
    <Suspense fallback={<SideNavPanel active={null} {...props} />}>
      <SideNavWithActiveRoute {...props} />
    </Suspense>
  );
}

function SideNavWithActiveRoute(props: CampusVoiceSideNavProps) {
  return <SideNavPanel active={getActiveNavValue(props.items, usePathname())} {...props} />;
}

function SideNavPanel({ active, items, homeHref, primaryAction, areaLabel }: CampusVoiceSideNavProps & { active: string | null }) {
  return (
    <Box
      component="nav"
      aria-label="Navegação principal"
      sx={{
        display: { xs: 'none', md: 'flex' },
        flexDirection: 'column',
        gap: 3,
        position: 'fixed',
        top: 0,
        bottom: 0,
        left: 0,
        width: LAYOUT.sideNavWidth,
        px: 2,
        py: 3,
        bgcolor: 'background.paper',
        borderRight: 1,
        borderColor: 'divider',
        zIndex: (theme) => theme.zIndex.appBar,
      }}
    >
      <Box
        component={NextLink}
        href={homeHref}
        sx={{ display: 'flex', alignItems: 'center', gap: 1.5, px: 1, color: 'text.primary', textDecoration: 'none' }}
      >
        <CampusVoiceLogo size={40} />
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="h5" component="span" sx={{ fontWeight: 700, display: 'block' }}>
            CampusVoice
          </Typography>
          {areaLabel && (
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', fontWeight: 600 }}>
              {areaLabel}
            </Typography>
          )}
        </Box>
      </Box>

      {primaryAction && (
        <CampusVoicePrimaryBtn href={primaryAction.href} startIcon={primaryAction.icon} size="medium" fullWidth>
          {primaryAction.label}
        </CampusVoicePrimaryBtn>
      )}

      <List disablePadding sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
        {items.map((item) => {
          const selected = active === item.value;
          return (
            <ListItemButton
              key={item.value}
              href={item.href}
              selected={selected}
              aria-current={selected ? 'page' : undefined}
              sx={{
                minHeight: 48,
                borderRadius: '12px',
                color: selected ? 'text.primary' : 'text.secondary',
                '&:hover': { bgcolor: 'neutral.100', color: 'text.primary' },
                '&.Mui-selected, &.Mui-selected:hover': { bgcolor: 'neutral.100' },
                '&.Mui-selected::before': {
                  content: '""',
                  position: 'absolute',
                  left: 0,
                  top: 10,
                  bottom: 10,
                  width: 4,
                  borderRadius: '4px',
                  bgcolor: 'primary.main',
                },
              }}
            >
              <ListItemIcon sx={{ minWidth: 40, color: 'inherit' }}>{item.icon}</ListItemIcon>
              <ListItemText
                primary={item.label}
                slotProps={{ primary: { sx: { fontWeight: selected ? 600 : 400 } } }}
              />
            </ListItemButton>
          );
        })}
      </List>

      <Typography variant="caption" color="text.secondary" sx={{ mt: 'auto', px: 1 }}>
        ESTG · IPVC
      </Typography>
    </Box>
  );
}
