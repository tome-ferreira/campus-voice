'use client';

import Box, { type BoxProps } from '@mui/material/Box';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import ChatBubbleOutlineRounded from '@mui/icons-material/ChatBubbleOutlineRounded';
import type { Comment } from '@/types';
import { CampusVoiceComment, DEFAULT_COMMENT_MAX_DEPTH } from '../CampusVoiceComment';
import { CampusVoiceCommentInput } from '../CampusVoiceCommentInput';
import { commentCountLabel } from '../CampusVoiceCommentCount';
import { CampusVoiceEmptyState } from '../CampusVoiceEmptyState';
import { CampusVoiceErrorState } from '../CampusVoiceErrorState';
import { CampusVoiceSectionTitle } from '../CampusVoiceSectionTitle';

export type CampusVoiceCommentThreadProps = Omit<BoxProps, 'children'> & {
  comments: Comment[] | undefined;
  /** Total de comentários (inclui respostas). */
  count: number;
  /** Cria um comentário de topo (sem `parentId`) ou uma resposta. */
  onAddComment: (body: string, parentId?: string) => Promise<void>;
  loading?: boolean;
  error?: boolean;
  onRetry?: () => void;
  maxDepth?: number;
};

/** Secção de comentários: título "N comentários", campo para comentar e a árvore de comentários. */
export function CampusVoiceCommentThread({
  comments,
  count,
  onAddComment,
  loading = false,
  error = false,
  onRetry,
  maxDepth = DEFAULT_COMMENT_MAX_DEPTH,
  ...rest
}: CampusVoiceCommentThreadProps) {
  const handleReply = (parentId: string, body: string) => onAddComment(body, parentId);

  return (
    <Box component="section" aria-labelledby="comentarios-titulo" {...rest}>
      <CampusVoiceSectionTitle id="comentarios-titulo" sx={{ mb: 2 }}>
        {commentCountLabel(count)}
      </CampusVoiceSectionTitle>

      <CampusVoiceCommentInput onSubmit={(body) => onAddComment(body)} disabled={loading || error} sx={{ mb: 3 }} />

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
          description="Sê o primeiro a comentar esta sugestão."
        />
      )}

      {!loading && !error && comments && comments.length > 0 && (
        <Stack component="ul" spacing={3} sx={{ p: 0, m: 0 }}>
          {comments.map((comment) => (
            <CampusVoiceComment key={comment.id} comment={comment} onReply={handleReply} maxDepth={maxDepth} />
          ))}
        </Stack>
      )}
    </Box>
  );
}
