'use client';

import Alert from '@mui/material/Alert';
import Box, { type BoxProps } from '@mui/material/Box';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import ChatBubbleOutlineRounded from '@mui/icons-material/ChatBubbleOutlineRounded';
import LockOutlined from '@mui/icons-material/LockOutlined';
import type { Comment } from '@/types';
import { CampusVoiceComment, DEFAULT_COMMENT_MAX_DEPTH } from '../CampusVoiceComment';
import { CampusVoiceCommentInput } from '../CampusVoiceCommentInput';
import { CampusVoiceEmptyState } from '../CampusVoiceEmptyState';
import { CampusVoiceErrorState } from '../CampusVoiceErrorState';
import { CampusVoiceSectionTitle } from '../CampusVoiceSectionTitle';

export type CampusVoiceCommentThreadProps = Omit<BoxProps, 'children'> & {
  comments: Comment[] | undefined;
  /** Título da secção: "21 comentários" (vem da API). */
  title: string;
  /** Cria um comentário de topo (sem `parentId`) ou uma resposta. */
  onAddComment?: (body: string, parentId?: string) => Promise<void>;
  /** Flag `canComment` da API: mostra o campo para comentar. */
  canComment?: boolean;
  /** Nota da API mostrada no lugar do campo quando não se pode comentar. */
  closedNotice?: string | null;
  /** Moderação: o botão de apagar aparece nos comentários com `canDelete`. */
  onDeleteComment?: (comment: Comment) => void;
  loading?: boolean;
  error?: boolean;
  onRetry?: () => void;
  maxDepth?: number;
};

/** Secção de comentários: título "N comentários", campo para comentar (ou nota) e a árvore de comentários. */
export function CampusVoiceCommentThread({
  comments,
  title,
  onAddComment,
  canComment = false,
  closedNotice,
  onDeleteComment,
  loading = false,
  error = false,
  onRetry,
  maxDepth = DEFAULT_COMMENT_MAX_DEPTH,
  ...rest
}: CampusVoiceCommentThreadProps) {
  const addComment = canComment ? onAddComment : undefined;
  const commentingEnabled = Boolean(addComment);
  const handleReply = onAddComment && ((parentId: string, body: string) => onAddComment(body, parentId));

  return (
    <Box component="section" aria-labelledby="comentarios-titulo" {...rest}>
      <CampusVoiceSectionTitle id="comentarios-titulo" sx={{ mb: 2 }}>
        {title}
      </CampusVoiceSectionTitle>

      {addComment && (
        <CampusVoiceCommentInput onSubmit={(body) => addComment(body)} disabled={loading || error} sx={{ mb: 3 }} />
      )}
      {!commentingEnabled && closedNotice && (
        <Alert severity="info" icon={<LockOutlined />} variant="outlined" sx={{ mb: 3, bgcolor: 'background.paper' }}>
          {closedNotice}
        </Alert>
      )}

      {loading && (
        <Stack spacing={2.5} aria-busy="true" aria-label="A carregar comentários">
          {Array.from({ length: 3 }, (_, i) => (
            <Box key={i}>
              <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', mb: 1 }}>
                <Skeleton variant="circular" width={24} height={24} />
                <Skeleton variant="text" width="35%" />
              </Box>
              <Skeleton variant="rounded" height={56} />
            </Box>
          ))}
        </Stack>
      )}

      {!loading && error && <CampusVoiceErrorState title="Não foi possível carregar os comentários" onRetry={onRetry} />}

      {!loading && !error && comments?.length === 0 && (
        <CampusVoiceEmptyState
          icon={<ChatBubbleOutlineRounded />}
          title="Ainda não há comentários"
          description={commentingEnabled ? 'Sê o primeiro a comentar esta sugestão.' : undefined}
        />
      )}

      {!loading && !error && comments && comments.length > 0 && (
        <Stack component="ul" spacing={3} sx={{ p: 0, m: 0 }}>
          {comments.map((comment) => (
            <CampusVoiceComment
              key={comment.id}
              comment={comment}
              onReply={handleReply}
              onDelete={onDeleteComment}
              maxDepth={maxDepth}
            />
          ))}
        </Stack>
      )}
    </Box>
  );
}
