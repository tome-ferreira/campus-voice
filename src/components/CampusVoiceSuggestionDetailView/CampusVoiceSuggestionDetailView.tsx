'use client';

import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import CheckRounded from '@mui/icons-material/CheckRounded';
import DeleteOutlineRounded from '@mui/icons-material/DeleteOutlineRounded';
import { notFound, useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { ROUTES, SUGGESTION_DELETED_PARAM, type AppArea } from '@/lib/routes';
import { useAsync } from '@/lib/useAsync';
import { useSuggestionVoting } from '@/lib/useSuggestionVoting';
import { useToast } from '@/lib/useToast';
import { commentsService, getErrorMessage, isNotFound, suggestionsService } from '@/services';
import { API_BASE_URL } from '@/services/apiClient';
import { session } from '@/services/session';
import type { Comment, CommentThread, Suggestion } from '@/types';
import { CampusVoiceCommentThread } from '../CampusVoiceCommentThread';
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
import { CampusVoiceVotesSection } from '../CampusVoiceVotesSection';

export interface CampusVoiceSuggestionDetailViewProps {
  /**
   * `user`: secção de votos interativa. `admin`: só a pontuação.
   * As ações disponíveis (votar, comentar, aplicar, apagar) vêm das flags `can*` da API.
   */
  mode: AppArea;
}

type PendingConfirm = { kind: 'apply' } | { kind: 'deleteSuggestion' } | { kind: 'deleteComment'; comment: Comment };

/** Detalhe de uma sugestão, partilhado por `/sugestoes/[id]` e `/admin/sugestoes/[id]`. Renderizar dentro de `<Suspense>`. */
export function CampusVoiceSuggestionDetailView({ mode }: CampusVoiceSuggestionDetailViewProps) {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const toast = useToast();
  const [confirm, setConfirm] = useState<PendingConfirm | null>(null);
  const [busy, setBusy] = useState(false);

  const suggestion = useAsync(() => suggestionsService.getById(id), id);
  const thread = useAsync(() => commentsService.listBySuggestion(id), id);
  const voting = useSuggestionVoting((saved) => suggestion.setData(() => saved));

  const setThreadData = thread.setData;
  const setSuggestionData = suggestion.setData;
  const reloadSuggestion = suggestion.reload;

  // useEffect - hook do React - corre o código depois de o componente aparecer no ecrã
  useEffect(() => {
    const token = session.getToken(); // Token de sessao

    if (!token) {
      return;
    }

    // Liga ao servidor de sockets
    const socket = io(API_BASE_URL, { auth: { token } });

    // Quando a ligação estiver feita (e em cada religação) entra na sala dos comentarios da sugestao
    socket.on('connect', () => {
      socket.emit('entrar', `suggestion:${id}:comments`);
    });

    // Quando alguém comenta, apaga um comentário ou a sugestão é aplicada, vem a conversa nova
    socket.on('comments:updated', (novosComentarios: CommentThread) => {
      setThreadData(() => novosComentarios);
      // A sugestão também muda (contagem, estado "aplicada"): volta a pedi-la à API
      suggestionsService.getById(id).then((s) => setSuggestionData(() => s), () => undefined);
    });

    // A sugestão foi apagada: recarregar dá 404 e mostra a página de "não encontrada"
    socket.on('comments:removed', () => {
      reloadSuggestion();
    });

    // Ao sair da pagina desconecta do socket
    return () => {
      socket.disconnect();
    };
  }, [id, setThreadData, setSuggestionData, reloadSuggestion]);

  if (isNotFound(suggestion.error)) notFound();

  const data = suggestion.data;
  const applied = data?.status === 'applied';

  /** Depois de comentar, comentar outra coisa ou apagar, a secção e a sugestão vêm atualizadas da API. */
  const refreshSuggestion = () => suggestionsService.getById(id).then((s) => suggestion.setData(() => s), () => undefined);

  const addComment = async (body: string, parentId?: string) => {
    try {
      const updated = await commentsService.create(id, body, parentId);
      thread.setData(() => updated);
      void refreshSuggestion();
    } catch (error) {
      toast.error(getErrorMessage(error, 'Não foi possível publicar o comentário. Tenta novamente.'));
      throw error; // mantém o texto no campo
    }
  };

  const deleteComment = async (comment: Comment) => {
    setBusy(true);
    try {
      const updated = await commentsService.delete(comment.id);
      thread.setData(() => updated);
      void refreshSuggestion();
      toast.success('Comentário apagado.');
    } catch (error) {
      toast.error(getErrorMessage(error, 'Não foi possível apagar o comentário. Tenta novamente.'));
    } finally {
      setBusy(false);
      setConfirm(null);
    }
  };

  const markApplied = async (current: Suggestion) => {
    setBusy(true);
    try {
      const saved = await suggestionsService.markApplied(current.id);
      suggestion.setData(() => saved);
      thread.reload();
      toast.success('Sugestão marcada como aplicada.');
    } catch (error) {
      toast.error(getErrorMessage(error, 'Não foi possível marcar a sugestão como aplicada. Tenta novamente.'));
    } finally {
      setBusy(false);
      setConfirm(null);
    }
  };

  /** Sai da página, por isso espera pela API com o modal em carregamento. */
  const deleteSuggestion = async (current: Suggestion) => {
    setBusy(true);
    try {
      await suggestionsService.delete(current.id);
      router.replace(`${ROUTES.admin.suggestions}?${SUGGESTION_DELETED_PARAM}=1`);
    } catch (error) {
      setBusy(false);
      setConfirm(null);
      toast.error(getErrorMessage(error, 'Não foi possível apagar a sugestão. Tenta novamente.'));
    }
  };

  return (
    <>
      <CampusVoicePageHeader
        showBack
        title={data?.title}
        actions={applied && <CampusVoiceSuccessBadge label={data.statusLabel} />}
      />

      {suggestion.loading && <CampusVoiceDetailSkeleton />}

      {!suggestion.loading && suggestion.error !== undefined && (
        <CampusVoiceErrorState title="Não foi possível carregar a sugestão" onRetry={suggestion.reload} />
      )}

      {data && (
        <Stack spacing={3}>
          <Stack spacing={2}>
            <CampusVoiceUserMeta name={data.author.name} createdAt={data.createdAt} createdAtLabel={data.createdAtLabel} />
            <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
              {data.body}
            </Typography>
            <Box>
              {mode === 'admin' ? (
                <CampusVoiceScore scoreLabel={data.scoreLabel} orientation="horizontal" sx={{ justifyContent: 'flex-start' }} />
              ) : (
                <CampusVoiceVotesSection
                  orientation="horizontal"
                  scoreLabel={data.scoreLabel}
                  userVote={data.userVote}
                  onVote={(value) => voting.vote(data.id, value)}
                  disabled={!data.canVote || voting.pendingIds.has(data.id)}
                  disabledReason={data.votesDisabledReason}
                  sx={{ ml: -1, alignSelf: 'flex-start', display: 'inline-flex' }}
                />
              )}
            </Box>
          </Stack>

          <Divider />

          <CampusVoiceCommentThread
            id="comentarios"
            sx={{ scrollMarginTop: 16 }}
            title={thread.data?.commentCountLabel ?? data.commentCountLabel}
            comments={thread.data?.comments}
            loading={thread.loading}
            error={thread.error !== undefined}
            onRetry={thread.reload}
            onAddComment={addComment}
            canComment={thread.data?.canComment}
            closedNotice={thread.data?.closedNotice}
            onDeleteComment={(comment) => setConfirm({ kind: 'deleteComment', comment })}
          />

          {(data.canMarkApplied || data.canDelete) && (
            <>
              <Divider />
              <Stack component="section" aria-label="Ações de administração" direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
                {data.canMarkApplied && (
                  <CampusVoicePrimaryBtn startIcon={<CheckRounded />} onClick={() => setConfirm({ kind: 'apply' })}>
                    Marcar como aplicada
                  </CampusVoicePrimaryBtn>
                )}
                {data.canDelete && (
                  <CampusVoiceDangerBtn
                    size="large"
                    startIcon={<DeleteOutlineRounded />}
                    onClick={() => setConfirm({ kind: 'deleteSuggestion' })}
                  >
                    Apagar sugestão
                  </CampusVoiceDangerBtn>
                )}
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
            loading={busy}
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
            loading={busy}
            onConfirm={() => deleteSuggestion(data)}
            onClose={() => setConfirm(null)}
          >
            {data.deleteConfirmText}
          </CampusVoiceModal>
        </>
      )}

      <CampusVoiceModal
        open={confirm?.kind === 'deleteComment'}
        variant="danger"
        title="Apagar comentário?"
        confirmLabel="Apagar comentário"
        loading={busy}
        onConfirm={() => confirm?.kind === 'deleteComment' && deleteComment(confirm.comment)}
        onClose={() => setConfirm(null)}
      >
        {confirm?.kind === 'deleteComment' ? confirm.comment.deleteConfirmText : ''}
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
