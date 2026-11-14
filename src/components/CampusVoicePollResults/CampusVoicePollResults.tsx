import Stack, { type StackProps } from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { PollOption } from '@/types';
import { CampusVoicePollOption } from '../CampusVoicePollOption';

export type CampusVoicePollResultsProps = Omit<StackProps, 'children'> & {
  options: PollOption[];
  /** "537 votos" (vem da API) */
  totalVotesLabel?: string;
};

/**
 * Resultados agregados de uma votação: por opção, nº de votos, percentagem e barra, mais o total.
 * Só contagens: o voto é secreto. A opção mais votada vem marcada pela API (`isLeading`).
 */
export function CampusVoicePollResults({ options, totalVotesLabel, spacing = 1.5, ...rest }: CampusVoicePollResultsProps) {
  return (
    <Stack spacing={spacing} {...rest}>
      <Stack component="ul" spacing={spacing} sx={{ listStyle: 'none', p: 0, m: 0 }}>
        {options.map((option) => (
          <li key={option.id}>
            <CampusVoicePollOption hideRadio option={option} selected={Boolean(option.isLeading)} />
          </li>
        ))}
      </Stack>
      {totalVotesLabel && (
        <Typography variant="body2" color="text.secondary">
          Total: <strong>{totalVotesLabel}</strong>
        </Typography>
      )}
    </Stack>
  );
}
