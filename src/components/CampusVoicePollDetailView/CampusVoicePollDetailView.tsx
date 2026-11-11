'use client';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import LockOutlined from '@mui/icons-material/LockOutlined';
import LockOpenOutlined from '@mui/icons-material/LockOpenOutlined';
import { notFound, useParams } from 'next/navigation';
import { useState } from 'react';
import { fromDateTimeLocalValue, isFutureDateTimeLocal } from '@/lib/dateTime';
import type { AppArea } from '@/lib/routes';
import { useAsync } from '@/lib/useAsync';
import { useToast } from '@/lib/useToast';
import { ServiceError, getErrorMessage, pollsService } from '@/services';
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
  /** `user`: escolhe e guarda o voto. `admin`: vê sempre os resultados (só contagens), fecha e reabre. */
  mode: AppArea;
}

type ToastApi = ReturnType<typeof useToast>;

interface PollSectionProps {
  poll: Poll;
  /** Atualiza a votação no estado da página (atualizações otimistas). */
  setPoll: (update: (poll: Poll) => Poll) => void;
  toast: ToastApi;
}

/** Detalhe de uma votação, partilhado por `/votacoes/[id]` e `/admin/votacoes/[id]`. Renderizar dentro de `<Suspense>`. */
export function CampusVoicePollDetailView({ mode }: CampusVoicePollDetailViewProps) {
  const { id } = useParams<{ id: string }>();
  const poll = useAsync(() => pollsService.getById(id), id);
  const toast = useToast();

  if (poll.error instanceof ServiceError && poll.error.code === 'NOT_FOUND') notFound();

  const data = poll.data;
  const closed = data?.status === 'closed';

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
            {(closed || mode === 'admin') && <CampusVoiceStatusChip status={data.status} sx={{ alignSelf: 'flex-start' }} />}
            <CampusVoiceDateRange openedAt={data.openedAt} closesAt={data.closesAt} closed={closed} />
          </Stack>

          {mode === 'admin' ? (
            <PollAdminSection poll={data} setPoll={poll.setData} toast={toast} />
          ) : (
            <PollVotingSection poll={data} setPoll={poll.setData} toast={toast} />
          )}
        </Stack>
      )}

      <CampusVoiceToast {...toast.props} />
    </>
  );
}

/** Utilizador: escolhe uma opção e guarda o voto (otimista, com rollback). */
function PollVotingSection({ poll, setPoll, toast }: PollSectionProps) {
  /** Escolha local ainda não guardada (`null` = usa o voto guardado). */
  const [choice, setChoice] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const closed = poll.status === 'closed';
  const selected = choice ?? poll.userOptionId;
  const showResults = closed || poll.userOptionId !== null;
  const canSave = !closed && selected !== null && selected !== poll.userOptionId && !saving;

  const saveVote = async () => {
    if (!selected || !canSave) return;
    const previous = poll;
    setPoll((p) => ({ ...p, userOptionId: selected }));
    setSaving(true);
    try {
      const saved = await pollsService.submitVote(poll.id, selected);
      setPoll(() => saved);
      setChoice(null);
      toast.success('O teu voto foi guardado.');
    } catch (error) {
      setPoll(() => previous);
      toast.error(getErrorMessage(error, 'Não foi possível guardar o teu voto. Tenta novamente.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <Box component="section" aria-labelledby="opcoes-titulo">
        <CampusVoiceSectionTitle id="opcoes-titulo" sx={{ mb: 1.5 }}>
          {closed ? 'Resultados' : 'Escolhe uma opção'}
        </CampusVoiceSectionTitle>
        <CampusVoicePollOptionList
          aria-labelledby="opcoes-titulo"
          options={poll.options}
          value={selected}
          onChange={setChoice}
          showResults={showResults}
          disabled={closed || saving}
        />
        {!closed && !showResults && (
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5 }}>
            Os resultados ficam visíveis depois de votares.
          </Typography>
        )}
      </Box>

      {!closed && (
        <CampusVoicePrimaryBtn fullWidth onClick={saveVote} loading={saving} disabled={!canSave}>
          {poll.userOptionId && selected !== poll.userOptionId ? 'Alterar o meu voto' : 'Guardar o meu voto'}
        </CampusVoicePrimaryBtn>
      )}
    </>
  );
}

/** Administração: resultados sempre visíveis (só contagens), fechar já ou reabrir com nova data de fecho. */
function PollAdminSection({ poll, setPoll, toast }: PollSectionProps) {
  const [dialog, setDialog] = useState<'close' | 'reopen' | null>(null);
  const [reopenAt, setReopenAt] = useState('');
  const closed = poll.status === 'closed';
  const reopenValid = isFutureDateTimeLocal(reopenAt);

  /** Aplica já a alteração no ecrã e repõe a votação anterior se o service falhar. */
  const optimistic = async (local: Partial<Poll>, request: () => Promise<Poll>, success: string, failure: string) => {
    setDialog(null);
    const previous = poll;
    setPoll((p) => ({ ...p, ...local }));
    try {
      const saved = await request();
      setPoll(() => saved);
      toast.success(success);
    } catch (error) {
      setPoll(() => previous);
      toast.error(getErrorMessage(error, failure));
    }
  };

  const closeNow = () =>
    optimistic(
      { status: 'closed', closesAt: new Date().toISOString() },
      () => pollsService.close(poll.id),
      'Votação fechada.',
      'Não foi possível fechar a votação. Tenta novamente.',
    );

  const reopen = () => {
    const closesAt = fromDateTimeLocalValue(reopenAt);
    if (!closesAt || !reopenValid) return;
    setReopenAt('');
    return optimistic(
      { status: 'open', closesAt },
      () => pollsService.reopen(poll.id, closesAt),
      'Votação reaberta.',
      'Não foi possível reabrir a votação. Tenta novamente.',
    );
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
        <CampusVoicePollResults options={poll.options} totalVotes={poll.totalVotes} />
      </Box>

      {closed ? (
        <CampusVoicePrimaryBtn fullWidth startIcon={<LockOpenOutlined />} onClick={() => setDialog('reopen')}>
          Reabrir votação
        </CampusVoicePrimaryBtn>
      ) : (
        <CampusVoiceDangerBtn fullWidth size="large" startIcon={<LockOutlined />} onClick={() => setDialog('close')}>
          Fechar votação agora
        </CampusVoiceDangerBtn>
      )}

      <CampusVoiceModal
        open={dialog === 'close'}
        variant="danger"
        title="Fechar votação agora?"
        confirmLabel="Fechar votação"
        onConfirm={closeNow}
        onClose={() => setDialog(null)}
      >
        A votação deixa de aceitar votos a partir de agora. Os votos já registados mantêm-se e podes reabri-la mais tarde.
      </CampusVoiceModal>

      <CampusVoiceModal
        open={dialog === 'reopen'}
        title="Reabrir votação"
        confirmLabel="Reabrir"
        confirmDisabled={!reopenValid}
        onConfirm={reopen}
        onClose={() => {
          setDialog(null);
          setReopenAt('');
        }}
      >
        <Stack spacing={2} sx={{ pt: 1 }}>
          <Typography variant="body2" color="text.secondary">
            Escolhe até quando a votação fica aberta. Os votos já registados mantêm-se.
          </Typography>
          <CampusVoiceDateTimeField
            label="Nova data de fecho"
            required
            value={reopenAt}
            onChange={(event) => setReopenAt(event.target.value)}
            minDateTime={new Date()}
            errorMessage={reopenAt && !reopenValid ? 'A data tem de ser no futuro.' : undefined}
          />
        </Stack>
      </CampusVoiceModal>
    </>
  );
}
