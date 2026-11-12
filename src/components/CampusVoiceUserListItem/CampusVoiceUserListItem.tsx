'use client';

import Box, { type BoxProps } from '@mui/material/Box';
import ListItemIcon from '@mui/material/ListItemIcon';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import ArrowDownwardRounded from '@mui/icons-material/ArrowDownwardRounded';
import ArrowUpwardRounded from '@mui/icons-material/ArrowUpwardRounded';
import DeleteOutlineRounded from '@mui/icons-material/DeleteOutlineRounded';
import MoreVertRounded from '@mui/icons-material/MoreVertRounded';
import { useId, useState } from 'react';
import type { User } from '@/types';
import { CampusVoiceAvatar } from '../CampusVoiceAvatar';
import { CampusVoiceIconBtn } from '../CampusVoiceIconBtn';
import { CampusVoiceRoleChip } from '../CampusVoiceRoleChip';

export type UserAction = 'promote' | 'demote' | 'delete';

export type CampusVoiceUserListItemProps = Omit<BoxProps, 'children'> & {
  user: User;
  /** É a conta com sessão iniciada? (não se pode alterar a si própria) */
  isCurrentUser?: boolean;
  onAction: (action: UserAction, user: User) => void;
  /** Há uma ação a ser guardada para este utilizador. */
  pending?: boolean;
};

/** Por que razão as ações estão bloqueadas (`null` = não estão). Decide pela flag `isProtected`, nunca pelo email. */
export const userActionsLockReason = (user: User, isCurrentUser: boolean) =>
  user.isProtected ? 'Conta protegida' : isCurrentUser ? 'Não podes alterar a tua própria conta' : null;

/** Linha da lista de utilizadores: avatar, nome, email, papel e menu de ações (promover/despromover, apagar). */
export function CampusVoiceUserListItem({
  user,
  isCurrentUser = false,
  onAction,
  pending = false,
  sx,
  ...rest
}: CampusVoiceUserListItemProps) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const menuId = useId();
  const name = `${user.firstName} ${user.lastName}`;
  const lockReason = userActionsLockReason(user, isCurrentUser);
  const isAdmin = user.role === 'admin';

  const choose = (action: UserAction) => {
    setAnchor(null);
    onAction(action, user);
  };

  const menuButton = (
    <CampusVoiceIconBtn
      aria-label={lockReason ? `Ações para ${name} (${lockReason})` : `Ações para ${name}`}
      aria-haspopup="menu"
      aria-controls={anchor ? menuId : undefined}
      aria-expanded={Boolean(anchor)}
      disabled={Boolean(lockReason) || pending}
      onClick={(event) => setAnchor(event.currentTarget)}
    >
      <MoreVertRounded />
    </CampusVoiceIconBtn>
  );

  return (
    <Box
      component="li"
      sx={[
        {
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
          p: 1.5,
          pr: 0.5,
          bgcolor: 'background.paper',
          border: 1,
          borderColor: 'divider',
          borderRadius: '16px',
          opacity: pending ? 0.6 : 1,
          transition: 'opacity 150ms',
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
      {...rest}
    >
      <CampusVoiceAvatar name={name} src={user.avatarUrl} size={40} />
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography variant="subtitle1" component="p" noWrap>
          {name}
          {isCurrentUser && (
            <Typography component="span" variant="body2" color="text.secondary">
              {' '}
              (tu)
            </Typography>
          )}
        </Typography>
        <Typography variant="body2" color="text.secondary" noWrap>
          {user.email}
        </Typography>
        <CampusVoiceRoleChip role={user.role} sx={{ mt: 0.75 }} />
      </Box>

      {lockReason ? (
        <Tooltip title={lockReason}>
          {/* um botão desativado não recebe eventos: o tooltip fica no wrapper */}
          <span>{menuButton}</span>
        </Tooltip>
      ) : (
        menuButton
      )}

      <Menu
        id={menuId}
        anchorEl={anchor}
        open={Boolean(anchor)}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        {isAdmin ? (
          <MenuItem onClick={() => choose('demote')} sx={{ minHeight: 44 }}>
            <ListItemIcon>
              <ArrowDownwardRounded fontSize="small" />
            </ListItemIcon>
            Despromover a utilizador
          </MenuItem>
        ) : (
          <MenuItem onClick={() => choose('promote')} sx={{ minHeight: 44 }}>
            <ListItemIcon>
              <ArrowUpwardRounded fontSize="small" />
            </ListItemIcon>
            Promover a admin
          </MenuItem>
        )}
        <MenuItem onClick={() => choose('delete')} sx={{ minHeight: 44, color: 'error.main' }}>
          <ListItemIcon sx={{ color: 'inherit' }}>
            <DeleteOutlineRounded fontSize="small" />
          </ListItemIcon>
          Apagar utilizador
        </MenuItem>
      </Menu>
    </Box>
  );
}
