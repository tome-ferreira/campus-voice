import Stack, { type StackProps } from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { PollOption } from '@/types';
import { CampusVoicePollOption, voteCountLabel } from '../CampusVoicePollOption';

export type CampusVoicePollResultsProps = Omit<StackProps, 'children'> & {
  options: PollOption[];
  totalVotes: number;
};

/**
 * Resultados agregados de uma votação: por opção, nº de votos, percentagem e barra, mais o total.
 * Só contagens: o voto é secreto, nunca se mostra quem votou.
 */
export function CampusVoicePollResults({ options, totalVotes, spacing = 1.5, ...rest }: CampusVoicePollResultsProps) {
  // a opção mais votada fica destacada (empates: todas as que têm o máximo)
  const max = Math.max(0, ...options.map((o) => o.voteCount));
  return (
    <Stack spacing={spacing} {...rest}>
      <Stack component="ul" spacing={spacing} sx={{ listStyle: 'none', p: 0, m: 0 }}>
        {options.map((option) => (
          <li key={option.id}>
            <CampusVoicePollOption
              hideRadio
              showResults
              value={option.id}
              label={option.label}
              percentage={option.percentage}
              voteCount={option.voteCount}
              selected={max > 0 && option.voteCount === max}
            />
          </li>
        ))}
      </Stack>
      <Typography variant="body2" color="text.secondary">
        Total: <strong>{voteCountLabel(totalVotes)}</strong>
      </Typography>
    </Stack>
  );
}
