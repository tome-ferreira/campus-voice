import Box from '@mui/material/Box';
import Skeleton from '@mui/material/Skeleton';
import Stack, { type StackProps } from '@mui/material/Stack';
import GroupOutlined from '@mui/icons-material/GroupOutlined';
import type { User } from '@/types';
import { CampusVoiceEmptyState } from '../CampusVoiceEmptyState';
import { CampusVoiceErrorState } from '../CampusVoiceErrorState';
import { CampusVoiceUserListItem, type UserAction } from '../CampusVoiceUserListItem';

export type CampusVoiceUserListProps = Omit<StackProps, 'children'> & {
  users: User[] | undefined;
  /** Id da conta com sessão iniciada. */
  currentUserId?: string;
  onAction: (action: UserAction, user: User) => void;
  pendingIds?: ReadonlySet<string>;
  loading?: boolean;
  error?: boolean;
  onRetry?: () => void;
  skeletonCount?: number;
};

/** Lista de utilizadores (administração) com estados de carregamento, erro e vazio. */
export function CampusVoiceUserList({
  users,
  currentUserId,
  onAction,
  pendingIds,
  loading = false,
  error = false,
  onRetry,
  skeletonCount = 5,
  spacing = 1.5,
  ...rest
}: CampusVoiceUserListProps) {
  if (loading) {
    return (
      <Stack spacing={spacing} aria-busy="true" aria-label="A carregar utilizadores" {...rest}>
        {Array.from({ length: skeletonCount }, (_, i) => (
          <Box key={i} sx={{ display: 'flex', gap: 1.5, alignItems: 'center', p: 1.5, border: 1, borderColor: 'divider', borderRadius: '16px' }}>
            <Skeleton variant="circular" width={40} height={40} />
            <Box sx={{ flex: 1 }}>
              <Skeleton variant="text" width="50%" />
              <Skeleton variant="text" width="70%" />
            </Box>
          </Box>
        ))}
      </Stack>
    );
  }

  if (error) return <CampusVoiceErrorState title="Não foi possível carregar os utilizadores" onRetry={onRetry} />;

  if (!users?.length) {
    return (
      <CampusVoiceEmptyState
        icon={<GroupOutlined />}
        title="Nenhum utilizador encontrado"
        description="Experimenta pesquisar por outro nome ou email, ou mudar o filtro."
      />
    );
  }

  return (
    <Stack component="ul" spacing={spacing} sx={{ listStyle: 'none', p: 0, m: 0 }} {...rest}>
      {users.map((user) => (
        <CampusVoiceUserListItem
          key={user.id}
          user={user}
          isCurrentUser={user.id === currentUserId}
          onAction={onAction}
          pending={pendingIds?.has(user.id)}
        />
      ))}
    </Stack>
  );
}
