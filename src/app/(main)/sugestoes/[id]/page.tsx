'use client';

import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { notFound, useParams } from 'next/navigation';
import { Suspense, useState } from 'react';
import {
  CampusVoiceCommentThread,
  CampusVoiceDetailSkeleton,
  CampusVoiceErrorState,
  CampusVoicePageHeader,
  CampusVoiceToast,
  CampusVoiceUserMeta,
  CampusVoiceVotesSection,
} from '@/components';
import { addCommentToTree, countComments, removeCommentFromTree, replaceCommentInTree } from '@/lib/comments';
import { useAsync } from '@/lib/useAsync';
import { useSuggestionVoting } from '@/lib/useSuggestionVoting';
import { ServiceError, commentsService, getErrorMessage, suggestionsService, userService } from '@/services';
import type { Comment } from '@/types';

function SuggestionDetailContent() {
  const { id } = useParams<{ id: string }>();
  const [toast, setToast] = useState<string | null>(null);

  const suggestion = useAsync(() => suggestionsService.getById(id), id);
  const comments = useAsync(() => commentsService.listBySuggestion(id), id);
  const user = useAsync(() => userService.getCurrentUser(), 'me');
  const voting = useSuggestionVoting(suggestion.data ? [suggestion.data] : undefined, (_, update) =>
    suggestion.setData(update),
  );

  if (suggestion.error instanceof ServiceError && suggestion.error.code === 'NOT_FOUND') notFound();

  /** Comentário otimista: aparece logo e é substituído pelo do servidor (ou removido se falhar). */
  const addComment = async (body: string, parentId?: string) => {
    if (!user.data) return;
    const temp: Comment = {
      id: `temp-${crypto.randomUUID()}`,
      author: user.data,
      body,
      createdAt: new Date().toISOString(),
      replies: [],
    };
    comments.setData((tree) => addCommentToTree(tree, temp, parentId));
    try {
      const saved = await commentsService.create(id, body, parentId);
      comments.setData((tree) => replaceCommentInTree(tree, temp.id, saved));
    } catch (error) {
      comments.setData((tree) => removeCommentFromTree(tree, temp.id));
      setToast(getErrorMessage(error, 'Não foi possível publicar o comentário. Tenta novamente.'));
      throw error; // mantém o texto no campo
    }
  };

  const data = suggestion.data;
  const commentCount = comments.data ? countComments(comments.data) : (data?.commentCount ?? 0);

  return (
    <>
      <CampusVoicePageHeader showBack title={data?.title} />

      {suggestion.loading && <CampusVoiceDetailSkeleton />}

      {!suggestion.loading && suggestion.error !== undefined && (
        <CampusVoiceErrorState title="Não foi possível carregar a sugestão" onRetry={suggestion.reload} />
      )}

      {data && (
        <Stack spacing={3}>
          <Stack spacing={2}>
            <CampusVoiceUserMeta
              name={`${data.author.firstName} ${data.author.lastName}`}
              createdAt={data.createdAt}
              avatarUrl={data.author.avatarUrl}
            />
            <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
              {data.body}
            </Typography>
            <Box>
              <CampusVoiceVotesSection
                orientation="horizontal"
                score={data.score}
                userVote={data.userVote}
                onVote={(value) => voting.vote(data.id, value)}
                disabled={voting.pendingIds.has(data.id)}
                sx={{ ml: -1 }}
              />
            </Box>
          </Stack>

          <Divider />

          <CampusVoiceCommentThread
            id="comentarios"
            sx={{ scrollMarginTop: 16 }}
            comments={comments.data}
            count={commentCount}
            loading={comments.loading}
            error={comments.error !== undefined}
            onRetry={comments.reload}
            onAddComment={addComment}
          />
        </Stack>
      )}

      <CampusVoiceToast message={voting.error ?? toast} onClose={() => (voting.error ? voting.clearError() : setToast(null))} />
    </>
  );
}

export default function SuggestionDetailPage() {
  // `useParams()` só é conhecido em runtime: <Suspense> deixa o resto da rota ser pré-renderizado
  return (
    <Suspense fallback={<CampusVoiceDetailSkeleton />}>
      <SuggestionDetailContent />
    </Suspense>
  );
}
