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
import type { ManagedUser, UserRole, UserRoleFilter } from '@/types';

const ROLE_CHANGE: Record<'promote' | 'demote', { role: UserRole; title: string; confirm: string; text: string }> = {
  promote: {
    role: 'admin',
    title: 'Promover a admin?',
    confirm: 'Promover',
    text: 'passa a ter acesso à área de administração: modera sugestões e comentários, gere votações e utilizadores.',
  },
  demote: {
    role: 'user',
    title: 'Despromover a utilizador?',
    confirm: 'Despromover',
    text: 'deixa de ter acesso à área de administração e passa a usar a app como utilizador comum.',
  },
};

export default function AdminUsersPage() {
  const [search, setSearch] = useState('');
  const [role, setRole] = useState<UserRoleFilter>('all');
  const query = useDebouncedValue(search.trim(), 300);
  const users = useAsync(() => userService.list({ search: query, role }), `${query}|${role}`);
  const [pendingIds, setPendingIds] = useState<ReadonlySet<string>>(new Set());
  const [confirm, setConfirm] = useState<{ action: UserAction; user: ManagedUser } | null>(null);
  const toast = useToast();

  const setPending = (id: string, pending: boolean) =>
    setPendingIds((current) => {
      const next = new Set(current);
      if (pending) next.add(id);
      else next.delete(id);
      return next;
    });

  /** Muda o papel e mostra o utilizador como a API o devolve. */
  const changeRole = async (user: ManagedUser, action: 'promote' | 'demote') => {
    setPending(user.id, true);
    try {
      const saved = await userService.setRole(user.id, ROLE_CHANGE[action].role);
      users.setData((list) => list.map((u) => (u.id === saved.id ? saved : u)));
      toast.success(`Papel de ${saved.name} alterado para ${saved.roleLabel}.`);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Não foi possível alterar o papel. Tenta novamente.'));
    } finally {
      setPending(user.id, false);
    }
  };

  /** Depois de apagar, volta a pedir a lista à API. */
  const deleteUser = async (user: ManagedUser) => {
    setPending(user.id, true);
    try {
      await userService.delete(user.id);
      users.reload();
      toast.success(`Conta de ${user.name} apagada.`);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Não foi possível apagar o utilizador. Tenta novamente.'));
    } finally {
      setPending(user.id, false);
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
        {confirm && roleChange ? `${confirm.user.name} ${roleChange.text}` : ''}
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
          ? `Também vão ser apagados as sugestões, os comentários (com as respostas, mesmo de outras pessoas), os votos em sugestões e os votos em votações de ${confirm.user.name}. Esta ação não pode ser desfeita.`
          : ''}
      </CampusVoiceModal>

      <CampusVoiceToast {...toast.props} />
    </>
  );
}
