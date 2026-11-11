'use client';

import Box from '@mui/material/Box';
import InputAdornment from '@mui/material/InputAdornment';
import SearchRounded from '@mui/icons-material/SearchRounded';
import { useState } from 'react';
import {
  CampusVoiceModal,
  CampusVoicePageHeader,
  CampusVoiceSelect,
  CampusVoiceTextField,
  CampusVoiceToast,
  CampusVoiceUserList,
  type UserAction,
} from '@/components';
import { USER_ROLE_FILTER_OPTIONS } from '@/lib/listParams';
import { useAsync } from '@/lib/useAsync';
import { useDebouncedValue } from '@/lib/useDebouncedValue';
import { useToast } from '@/lib/useToast';
import { getErrorMessage, userService } from '@/services';
import type { User, UserRole, UserRoleFilter } from '@/types';

const ROLE_CHANGE: Record<'promote' | 'demote', { role: UserRole; title: string; confirm: string; text: string; done: string }> = {
  promote: {
    role: 'admin',
    title: 'Promover a admin?',
    confirm: 'Promover',
    text: 'passa a ter acesso à área de administração: modera sugestões e comentários, gere votações e utilizadores.',
    done: 'Admin',
  },
  demote: {
    role: 'user',
    title: 'Despromover a utilizador?',
    confirm: 'Despromover',
    text: 'deixa de ter acesso à área de administração e passa a usar a app como utilizador comum.',
    done: 'Utilizador',
  },
};

const fullName = (user: User) => `${user.firstName} ${user.lastName}`;

export default function AdminUsersPage() {
  const [search, setSearch] = useState('');
  const [role, setRole] = useState<UserRoleFilter>('all');
  const query = useDebouncedValue(search.trim(), 300);
  const me = useAsync(() => userService.getCurrentUser(), 'me');
  const users = useAsync(() => userService.list({ search: query, role }), `${query}|${role}`);
  const [pendingIds, setPendingIds] = useState<ReadonlySet<string>>(new Set());
  const [confirm, setConfirm] = useState<{ action: UserAction; user: User } | null>(null);
  const toast = useToast();

  const setPending = (id: string, pending: boolean) =>
    setPendingIds((current) => {
      const next = new Set(current);
      if (pending) next.add(id);
      else next.delete(id);
      return next;
    });

  /** Altera já o papel na lista; repõe-no se o service falhar. */
  const changeRole = async (user: User, action: 'promote' | 'demote') => {
    const { role: nextRole, done } = ROLE_CHANGE[action];
    users.setData((list) => list.map((u) => (u.id === user.id ? { ...u, role: nextRole } : u)));
    setPending(user.id, true);
    try {
      const saved = await userService.setRole(user.id, nextRole);
      users.setData((list) => list.map((u) => (u.id === user.id ? saved : u)));
      toast.success(`Papel de ${fullName(user)} alterado para ${done}.`);
    } catch (error) {
      users.setData((list) => list.map((u) => (u.id === user.id ? user : u)));
      toast.error(getErrorMessage(error, 'Não foi possível alterar o papel. Tenta novamente.'));
    } finally {
      setPending(user.id, false);
    }
  };

  /** Tira já o utilizador da lista; volta a pô-lo no mesmo sítio se o service falhar. */
  const deleteUser = async (user: User) => {
    const index = users.data?.findIndex((u) => u.id === user.id) ?? -1;
    users.setData((list) => list.filter((u) => u.id !== user.id));
    try {
      await userService.delete(user.id);
      toast.success(`Conta de ${fullName(user)} apagada.`);
    } catch (error) {
      users.setData((list) => {
        const next = [...list];
        next.splice(index < 0 ? next.length : index, 0, user);
        return next;
      });
      toast.error(getErrorMessage(error, 'Não foi possível apagar o utilizador. Tenta novamente.'));
    }
  };

  const runConfirmed = () => {
    if (!confirm) return;
    const { action, user } = confirm;
    setConfirm(null);
    if (action === 'delete') void deleteUser(user);
    else void changeRole(user, action);
  };

  const roleChange = confirm && confirm.action !== 'delete' ? ROLE_CHANGE[confirm.action] : null;

  return (
    <>
      <CampusVoicePageHeader title="Utilizadores" />

      <Box sx={{ display: 'flex', gap: 1.5, mb: 2, flexWrap: { xs: 'wrap', sm: 'nowrap' } }}>
        <CampusVoiceTextField
          label="Pesquisar"
          placeholder="Nome ou email"
          type="search"
          size="small"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <SearchRounded />
                </InputAdornment>
              ),
            },
          }}
          sx={{ flex: '1 1 220px' }}
        />
        <CampusVoiceSelect
          label="Papel"
          options={USER_ROLE_FILTER_OPTIONS}
          value={role}
          onChange={setRole}
          sx={{ flex: { xs: '1 1 100%', sm: '0 0 170px' } }}
        />
      </Box>

      <CampusVoiceUserList
        users={users.data}
        currentUserId={me.data?.id}
        onAction={(action, user) => setConfirm({ action, user })}
        pendingIds={pendingIds}
        loading={users.loading}
        error={users.error !== undefined}
        onRetry={users.reload}
      />

      <CampusVoiceModal
        open={roleChange !== null}
        title={roleChange?.title ?? ''}
        confirmLabel={roleChange?.confirm}
        onConfirm={runConfirmed}
        onClose={() => setConfirm(null)}
      >
        {confirm && roleChange ? `${fullName(confirm.user)} ${roleChange.text}` : ''}
      </CampusVoiceModal>

      <CampusVoiceModal
        open={confirm?.action === 'delete'}
        variant="danger"
        title="Apagar utilizador?"
        confirmLabel="Apagar utilizador"
        onConfirm={runConfirmed}
        onClose={() => setConfirm(null)}
      >
        {confirm?.action === 'delete'
          ? `Também vão ser apagados as sugestões, os comentários (com as respostas, mesmo de outras pessoas), os votos em sugestões e os votos em votações de ${fullName(confirm.user)}. Esta ação não pode ser desfeita.`
          : ''}
      </CampusVoiceModal>

      <CampusVoiceToast {...toast.props} />
    </>
  );
}
