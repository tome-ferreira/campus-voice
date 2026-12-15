'use client';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import LockOutlined from '@mui/icons-material/LockOutlined';
import LockOpenOutlined from '@mui/icons-material/LockOpenOutlined';
import { notFound, useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { fromDateTimeLocalValue } from '@/lib/dateTime';
import type { AppArea } from '@/lib/routes';
import { useAsync } from '@/lib/useAsync';
import { useToast } from '@/lib/useToast';
import { API_BASE_URL } from '@/services/apiClient';
import { session } from '@/services/session';
import { ApiError, getErrorMessage, isNotFound, pollsService } from '@/services';
import type { Poll } from '@/types';
import { CampusVoiceDangerBtn } from '../CampusVoiceDangerBtn';
import { CampusVoiceDateRange } from '../CampusVoiceDateRange';
import { CampusVoiceDateTimeField } from '../CampusVoiceDateTimeField';
import { CampusVoiceDetailSkeleton } from '../CampusVoiceDetailSkeleton';
import { CampusVoiceErrorState } from '../CampusVoiceErrorState';
import { CampusVoiceModal } from '../CampusVoiceModal';
import { CampusVoicePageHeader } from '../CampusVoicePageHeader';
import { CampusVoicePollOptionList } from '../CampusVoicePollOptionList';
import { CampusVoicePollResults } from '../CampusVoicePollResults';
import { CampusVoicePrimaryBtn } from '../CampusVoicePrimaryBtn';
import { CampusVoiceSectionTitle } from '../CampusVoiceSectionTitle';
import { CampusVoiceStatusChip } from '../CampusVoiceStatusChip';
import { CampusVoiceToast } from '../CampusVoiceToast';

export interface CampusVoicePollDetailViewProps {
  /** `user`: escolhe e guarda o voto. `admin`: vê os resultados (só contagens), fecha e reabre. */
  mode: AppArea;
}

type ToastApi = ReturnType<typeof useToast>;

interface PollSectionProps {
  poll: Poll;
  /** Substitui a votação pela que a API devolveu. */
  setPoll: (poll: Poll) => void;
  toast: ToastApi;
}

/** Detalhe de uma votação, partilhado por `/votacoes/[id]` e `/admin/votacoes/[id]`. Renderizar dentro de `<Suspense>`. */
export function CampusVoicePollDetailView({ mode }: CampusVoicePollDetailViewProps) {
  const { id } = useParams<{ id: string }>();
  const poll = useAsync(() => pollsService.getById(id), id);
  const toast = useToast();
  const hasInitialData = poll.data !== undefined;
  const setPollData = poll.setData;

  useEffect(() => {
    if (!hasInitialData) return;
    const token = session.getToken();
    if (!token) return;

    const socket = io(API_BASE_URL, { auth: { token } });
    const joinPollRoom = () => socket.emit('entrar', `poll:${id}`);

    socket.on('connect', joinPollRoom);
    socket.on('poll:updated', (updatedPoll: Poll) => setPollData(() => updatedPoll));

    return () => {
      socket.disconnect();
    };
  }, [hasInitialData, id, setPollData]);

  if (isNotFound(poll.error)) notFound();

  const data = poll.data;
  const setPoll = (saved: Poll) => poll.setData(() => saved);

  return (
    <>
      <CampusVoicePageHeader showBack title={data?.title} />

      {poll.loading && <CampusVoiceDetailSkeleton lines={3} blocks={3} />}

      {!poll.loading && poll.error !== undefined && (
        <CampusVoiceErrorState title="Não foi possível carregar a votação" onRetry={poll.reload} />
      )}

      {data && (
        <Stack spacing={3}>
          <Box sx={{ bgcolor: 'background.paper', border: 1, borderColor: 'divider', borderRadius: '16px', p: 2 }}>
            <Typography variant="overline" color="text.secondary" sx={{ fontWeight: 600, lineHeight: 2 }}>
              Comunicado da Direção
            </Typography>
            <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap' }}>
              {data.description}
            </Typography>
          </Box>

          <Stack spacing={1}>
            {(data.status === 'closed' || mode === 'admin') && (
              <CampusVoiceStatusChip status={data.status} label={data.statusLabel} sx={{ alignSelf: 'flex-start' }} />
            )}
            <CampusVoiceDateRange openedAtLabel={data.openedAtLabel} closesAtLabel={data.closesAtLabel} />
          </Stack>

          {mode === 'admin' ? (
            <PollAdminSection poll={data} setPoll={setPoll} toast={toast} />
          ) : (
            <PollVotingSection poll={data} setPoll={setPoll} toast={toast} />
          )}
        </Stack>
      )}

      <CampusVoiceToast {...toast.props} />
    </>
  );
}

/** Utilizador: escolhe uma opção e guarda o voto; os resultados aparecem quando a API os envia. */
function PollVotingSection({ poll, setPoll, toast }: PollSectionProps) {
  /** Escolha local ainda não guardada (`null` = usa o voto guardado). */
  const [choice, setChoice] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const selected = choice ?? poll.userOptionId;
  const changed = selected !== null && selected !== poll.userOptionId;

  const saveVote = async () => {
    if (!selected || !changed) return;
    setSaving(true);
    try {
      setPoll(await pollsService.submitVote(poll.id, selected));
      setChoice(null);
      toast.success('O teu voto foi guardado.');
    } catch (error) {
      toast.error(getErrorMessage(error, 'Não foi possível guardar o teu voto. Tenta novamente.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <Box component="section" aria-labelledby="opcoes-titulo">
        <CampusVoiceSectionTitle id="opcoes-titulo" sx={{ mb: 1.5 }}>
          {poll.canVote ? 'Escolhe uma opção' : 'Resultados'}
        </CampusVoiceSectionTitle>
        <CampusVoicePollOptionList
          aria-labelledby="opcoes-titulo"
          options={poll.options}
          value={selected}
          onChange={setChoice}
          disabled={!poll.canVote || saving}
        />
        {!poll.resultsVisible && (
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5 }}>
            Os resultados ficam visíveis depois de votares.
          </Typography>
        )}
      </Box>

      {poll.canVote && (
        <CampusVoicePrimaryBtn fullWidth onClick={saveVote} loading={saving} disabled={!changed || saving}>
          {poll.hasVoted && changed ? 'Alterar o meu voto' : 'Guardar o meu voto'}
        </CampusVoicePrimaryBtn>
      )}
    </>
  );
}

/** Administração: resultados (só contagens), fechar já ou reabrir com nova data de fecho. */
function PollAdminSection({ poll, setPoll, toast }: PollSectionProps) {
  const [dialog, setDialog] = useState<'close' | 'reopen' | null>(null);
  const [reopenAt, setReopenAt] = useState('');
  const [reopenError, setReopenError] = useState<string | undefined>();
  const [busy, setBusy] = useState(false);

  const closeDialog = () => {
    setDialog(null);
    setReopenAt('');
    setReopenError(undefined);
  };

  const closeNow = async () => {
    setBusy(true);
    try {
      setPoll(await pollsService.close(poll.id));
      toast.success('Votação fechada.');
    } catch (error) {
      toast.error(getErrorMessage(error, 'Não foi possível fechar a votação. Tenta novamente.'));
    } finally {
      setBusy(false);
      closeDialog();
    }
  };

  /** A data é validada pela API; o erro aparece no próprio campo. */
  const reopen = async () => {
    setBusy(true);
    setReopenError(undefined);
    try {
      setPoll(await pollsService.reopen(poll.id, fromDateTimeLocalValue(reopenAt)));
      toast.success('Votação reaberta.');
      closeDialog();
    } catch (error) {
      if (error instanceof ApiError && error.errors.closesAt) {
        setReopenError(error.errors.closesAt);
      } else {
        toast.error(getErrorMessage(error, 'Não foi possível reabrir a votação. Tenta novamente.'));
        closeDialog();
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <Box component="section" aria-labelledby="resultados-titulo">
        <CampusVoiceSectionTitle id="resultados-titulo" sx={{ mb: 0.5 }}>
          Resultados
        </CampusVoiceSectionTitle>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
          O voto é secreto: só são mostradas as contagens.
        </Typography>
        <CampusVoicePollResults options={poll.options} totalVotesLabel={poll.totalVotesLabel} />
      </Box>

      {poll.canReopen && (
        <CampusVoicePrimaryBtn fullWidth startIcon={<LockOpenOutlined />} onClick={() => setDialog('reopen')}>
          Reabrir votação
        </CampusVoicePrimaryBtn>
      )}
      {poll.canClose && (
        <CampusVoiceDangerBtn fullWidth size="large" startIcon={<LockOutlined />} onClick={() => setDialog('close')}>
          Fechar votação agora
        </CampusVoiceDangerBtn>
      )}

      <CampusVoiceModal
        open={dialog === 'close'}
        variant="danger"
        title="Fechar votação agora?"
        confirmLabel="Fechar votação"
        loading={busy}
        onConfirm={closeNow}
        onClose={closeDialog}
      >
        A votação deixa de aceitar votos a partir de agora. Os votos já registados mantêm-se e podes reabri-la mais tarde.
      </CampusVoiceModal>

      <CampusVoiceModal
        open={dialog === 'reopen'}
        title="Reabrir votação"
        confirmLabel="Reabrir"
        confirmDisabled={!reopenAt}
        loading={busy}
        onConfirm={reopen}
        onClose={closeDialog}
      >
        <Stack spacing={2} sx={{ pt: 1 }}>
          <Typography variant="body2" color="text.secondary">
            Escolhe até quando a votação fica aberta. Os votos já registados mantêm-se.
          </Typography>
          <CampusVoiceDateTimeField
            label="Nova data de fecho"
            required
            value={reopenAt}
            onChange={(event) => {
              setReopenAt(event.target.value);
              setReopenError(undefined);
            }}
            errorMessage={reopenError}
          />
        </Stack>
      </CampusVoiceModal>
    </>
  );
}
