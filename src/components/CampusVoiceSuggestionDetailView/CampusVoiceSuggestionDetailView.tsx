'use client';

import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import CheckRounded from '@mui/icons-material/CheckRounded';
import DeleteOutlineRounded from '@mui/icons-material/DeleteOutlineRounded';
import { notFound, useParams, useRouter } from 'next/navigation';
import { useState } from 'react';
import {
  addCommentToTree,
  countComments,
  findCommentInTree,
  removeCommentFromTree,
  replaceCommentInTree,
} from '@/lib/comments';
import { ROUTES, SUGGESTION_DELETED_PARAM, type AppArea } from '@/lib/routes';
import { useAsync } from '@/lib/useAsync';
import { useSuggestionVoting } from '@/lib/useSuggestionVoting';
import { useToast } from '@/lib/useToast';
import { ServiceError, commentsService, getErrorMessage, suggestionsService, userService } from '@/services';
import type { Comment, Suggestion } from '@/types';
import { commentCountLabel } from '../CampusVoiceCommentCount';
import { APPLIED_COMMENTS_NOTICE, CampusVoiceCommentThread } from '../CampusVoiceCommentThread';
import { CampusVoiceDangerBtn } from '../CampusVoiceDangerBtn';
import { CampusVoiceDetailSkeleton } from '../CampusVoiceDetailSkeleton';
import { CampusVoiceErrorState } from '../CampusVoiceErrorState';
import { CampusVoiceModal } from '../CampusVoiceModal';
import { CampusVoicePageHeader } from '../CampusVoicePageHeader';
import { CampusVoicePrimaryBtn } from '../CampusVoicePrimaryBtn';
import { CampusVoiceScore } from '../CampusVoiceScore';
import { CampusVoiceSuccessBadge } from '../CampusVoiceSuccessBadge';
import { CampusVoiceToast } from '../CampusVoiceToast';
import { CampusVoiceUserMeta } from '../CampusVoiceUserMeta';
import { APPLIED_VOTES_REASON, CampusVoiceVotesSection } from '../CampusVoiceVotesSection';

export interface CampusVoiceSuggestionDetailViewProps {
  /**
   * `user`: vota e comenta (se não estiver aplicada).
   * `admin`: só vê a pontuação, não comenta, apaga comentários, marca como aplicada e apaga a sugestão.
   */
  mode: AppArea;
}

type PendingConfirm = { kind: 'apply' } | { kind: 'deleteSuggestion' } | { kind: 'deleteComment'; comment: Comment };

const repliesNotice = (replies: number) =>
  replies === 0
    ? 'Esta ação não pode ser desfeita.'
    : `${replies === 1 ? 'Vai ser apagada também a resposta' : `Vão ser apagadas também as ${replies} respostas`} a este comentário. Esta ação não pode ser desfeita.`;

const suggestionDeleteNotice = (comments: number) =>
  `${comments === 0 ? 'Vão ser apagados também' : `Vão ser apagados também ${comments === 1 ? 'o' : 'os'} ${commentCountLabel(comments)} e`} todos os votos desta sugestão. Esta ação não pode ser desfeita.`;

/** Detalhe de uma sugestão, partilhado por `/sugestoes/[id]` e `/admin/sugestoes/[id]`. Renderizar dentro de `<Suspense>`. */
export function CampusVoiceSuggestionDetailView({ mode }: CampusVoiceSuggestionDetailViewProps) {
  const isAdmin = mode === 'admin';
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const toast = useToast();
  const [confirm, setConfirm] = useState<PendingConfirm | null>(null);
  const [deletingSuggestion, setDeletingSuggestion] = useState(false);

  const suggestion = useAsync(() => suggestionsService.getById(id), id);
  const comments = useAsync(() => commentsService.listBySuggestion(id), id);
  const user = useAsync(() => userService.getCurrentUser(), 'me');
  const voting = useSuggestionVoting(suggestion.data ? [suggestion.data] : undefined, (_, update) =>
    suggestion.setData(update),
  );

  if (suggestion.error instanceof ServiceError && suggestion.error.code === 'NOT_FOUND') notFound();

  const data = suggestion.data;
  const applied = data?.status === 'applied';
  const commentCount = comments.data ? countComments(comments.data) : (data?.commentCount ?? 0);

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
      toast.error(getErrorMessage(error, 'Não foi possível publicar o comentário. Tenta novamente.'));
      throw error; // mantém o texto no campo
    }
  };

  /** Apaga já o comentário (e as respostas) do ecrã; repõe a árvore se o service falhar. */
  const deleteComment = async (comment: Comment) => {
    setConfirm(null);
    const previous = comments.data;
    comments.setData((tree) => removeCommentFromTree(tree, comment.id));
    try {
      await commentsService.delete(comment.id);
      toast.success('Comentário apagado.');
    } catch (error) {
      if (previous) comments.setData(() => previous);
      toast.error(getErrorMessage(error, 'Não foi possível apagar o comentário. Tenta novamente.'));
    }
  };

  const markApplied = async (current: Suggestion) => {
    setConfirm(null);
    suggestion.setData((s) => ({ ...s, status: 'applied', appliedAt: new Date().toISOString() }));
    try {
      const saved = await suggestionsService.markApplied(current.id);
      suggestion.setData(() => saved);
      toast.success('Sugestão marcada como aplicada.');
    } catch (error) {
      suggestion.setData(() => current);
      toast.error(getErrorMessage(error, 'Não foi possível marcar a sugestão como aplicada. Tenta novamente.'));
    }
  };

  /** Sai da página, por isso espera pela confirmação do service (com o modal em carregamento). */
  const deleteSuggestion = async (current: Suggestion) => {
    setDeletingSuggestion(true);
    try {
      await suggestionsService.delete(current.id);
      router.replace(`${ROUTES.admin.suggestions}?${SUGGESTION_DELETED_PARAM}=1`);
    } catch (error) {
      setDeletingSuggestion(false);
      setConfirm(null);
      toast.error(getErrorMessage(error, 'Não foi possível apagar a sugestão. Tenta novamente.'));
    }
  };

  const requestCommentDelete = (commentId: string) => {
    const comment = comments.data && findCommentInTree(comments.data, commentId);
    if (comment) setConfirm({ kind: 'deleteComment', comment });
  };

  return (
    <>
      <CampusVoicePageHeader showBack title={data?.title} actions={applied && <CampusVoiceSuccessBadge />} />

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
              {isAdmin ? (
                <CampusVoiceScore score={data.score} orientation="horizontal" sx={{ justifyContent: 'flex-start' }} />
              ) : (
                <CampusVoiceVotesSection
                  orientation="horizontal"
                  score={data.score}
                  userVote={data.userVote}
                  onVote={(value) => voting.vote(data.id, value)}
                  disabled={applied || voting.pendingIds.has(data.id)}
                  disabledReason={applied ? APPLIED_VOTES_REASON : undefined}
                  sx={{ ml: -1, alignSelf: 'flex-start', display: 'inline-flex' }}
                />
              )}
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
            canComment={!isAdmin && !applied}
            closedNotice={!isAdmin && applied ? APPLIED_COMMENTS_NOTICE : undefined}
            canDelete={isAdmin}
            onDeleteComment={isAdmin ? requestCommentDelete : undefined}
          />

          {isAdmin && (
            <>
              <Divider />
              <Stack component="section" aria-label="Ações de administração" direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
                {!applied && (
                  <CampusVoicePrimaryBtn startIcon={<CheckRounded />} onClick={() => setConfirm({ kind: 'apply' })}>
                    Marcar como aplicada
                  </CampusVoicePrimaryBtn>
                )}
                <CampusVoiceDangerBtn
                  size="large"
                  startIcon={<DeleteOutlineRounded />}
                  onClick={() => setConfirm({ kind: 'deleteSuggestion' })}
                >
                  Apagar sugestão
                </CampusVoiceDangerBtn>
              </Stack>
            </>
          )}
        </Stack>
      )}

      {data && (
        <>
          <CampusVoiceModal
            open={confirm?.kind === 'apply'}
            title="Marcar sugestão como aplicada?"
            confirmLabel="Marcar como aplicada"
            onConfirm={() => markApplied(data)}
            onClose={() => setConfirm(null)}
          >
            A sugestão fica com o selo &quot;Aplicada&quot; e deixa de aceitar votos e comentários novos. Os votos e
            comentários existentes continuam visíveis.
          </CampusVoiceModal>

          <CampusVoiceModal
            open={confirm?.kind === 'deleteSuggestion'}
            variant="danger"
            title="Apagar sugestão?"
            confirmLabel="Apagar sugestão"
            loading={deletingSuggestion}
            onConfirm={() => deleteSuggestion(data)}
            onClose={() => setConfirm(null)}
          >
            {suggestionDeleteNotice(commentCount)}
          </CampusVoiceModal>
        </>
      )}

      <CampusVoiceModal
        open={confirm?.kind === 'deleteComment'}
        variant="danger"
        title="Apagar comentário?"
        confirmLabel="Apagar comentário"
        onConfirm={() => confirm?.kind === 'deleteComment' && deleteComment(confirm.comment)}
        onClose={() => setConfirm(null)}
      >
        {confirm?.kind === 'deleteComment' ? repliesNotice(countComments(confirm.comment.replies)) : ''}
      </CampusVoiceModal>

      <CampusVoiceToast
        {...toast.props}
        message={voting.error ?? toast.props.message}
        severity={voting.error ? 'error' : toast.props.severity}
        onClose={() => (voting.error ? voting.clearError() : toast.close())}
      />
    </>
  );
}
