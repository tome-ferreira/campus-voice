'use client';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { notFound, useParams } from 'next/navigation';
import { Suspense, useState } from 'react';
import {
  CampusVoiceDateRange,
  CampusVoiceDetailSkeleton,
  CampusVoiceErrorState,
  CampusVoicePageHeader,
  CampusVoicePollOptionList,
  CampusVoicePrimaryBtn,
  CampusVoiceSectionTitle,
  CampusVoiceStatusChip,
  CampusVoiceToast,
} from '@/components';
import { useAsync } from '@/lib/useAsync';
import { ServiceError, getErrorMessage, pollsService } from '@/services';
import type { Poll } from '@/types';

function PollDetailContent() {
  const { id } = useParams<{ id: string }>();
  const poll = useAsync(() => pollsService.getById(id), id);
  /** Escolha local ainda não guardada (`null` = usa o voto guardado). */
  const [choice, setChoice] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ message: string; severity: 'success' | 'error' } | null>(null);

  if (poll.error instanceof ServiceError && poll.error.code === 'NOT_FOUND') notFound();

  const data = poll.data;
  const closed = data?.status === 'closed';
  const selected = choice ?? data?.userOptionId ?? null;
  const showResults = closed || data?.userOptionId != null;
  const canSave = Boolean(data && !closed && selected && selected !== data.userOptionId && !saving);

  /** Guarda o voto de forma otimista; repõe a votação anterior se falhar. */
  const saveVote = async () => {
    if (!data || !selected || !canSave) return;
    const previous: Poll = data;
    poll.setData((p) => ({ ...p, userOptionId: selected }));
    setSaving(true);
    try {
      const saved = await pollsService.submitVote(data.id, selected);
      poll.setData(() => saved);
      setChoice(null);
      setToast({ message: 'O teu voto foi guardado.', severity: 'success' });
    } catch (error) {
      poll.setData(() => previous);
      setToast({ message: getErrorMessage(error, 'Não foi possível guardar o teu voto. Tenta novamente.'), severity: 'error' });
    } finally {
      setSaving(false);
    }
  };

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
            {closed && <CampusVoiceStatusChip status="closed" sx={{ alignSelf: 'flex-start' }} />}
            <CampusVoiceDateRange openedAt={data.openedAt} closesAt={data.closesAt} closed={closed} />
          </Stack>

          <Box component="section" aria-labelledby="opcoes-titulo">
            <CampusVoiceSectionTitle id="opcoes-titulo" sx={{ mb: 1.5 }}>
              {closed ? 'Resultados' : 'Escolhe uma opção'}
            </CampusVoiceSectionTitle>
            <CampusVoicePollOptionList
              aria-labelledby="opcoes-titulo"
              options={data.options}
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
              {data.userOptionId && selected !== data.userOptionId ? 'Alterar o meu voto' : 'Guardar o meu voto'}
            </CampusVoicePrimaryBtn>
          )}
        </Stack>
      )}

      <CampusVoiceToast message={toast?.message ?? null} severity={toast?.severity} onClose={() => setToast(null)} />
    </>
  );
}

export default function PollDetailPage() {
  // `useParams()` só é conhecido em runtime: <Suspense> deixa o resto da rota ser pré-renderizado
  return (
    <Suspense fallback={<CampusVoiceDetailSkeleton lines={3} blocks={3} />}>
      <PollDetailContent />
    </Suspense>
  );
}
