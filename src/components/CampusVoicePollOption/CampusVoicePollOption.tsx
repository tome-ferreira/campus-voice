import Box, { type BoxProps } from '@mui/material/Box';
import LinearProgress from '@mui/material/LinearProgress';
import Radio from '@mui/material/Radio';
import Typography from '@mui/material/Typography';

export type CampusVoicePollOptionProps = Omit<BoxProps, 'children'> & {
  /** Id da opção (valor do radio dentro do `RadioGroup`). */
  value: string;
  label: string;
  /** 0–100 */
  percentage: number;
  selected: boolean;
  /** Mostra a percentagem e a barra de progresso. */
  showResults: boolean;
  disabled?: boolean;
  /** Só resultados (sem radio): usado em `CampusVoicePollResults`. */
  hideRadio?: boolean;
  /** Nº de votos, mostrado ao lado da percentagem. */
  voteCount?: number;
};

export const voteCountLabel = (count: number) => `${count} ${count === 1 ? 'voto' : 'votos'}`;

/**
 * Opção de uma votação: radio + label + percentagem + barra. Usar dentro de `CampusVoicePollOptionList`.
 * Com `hideRadio` é só uma linha de resultados.
 */
export function CampusVoicePollOption({
  value,
  label,
  percentage,
  selected,
  showResults,
  disabled = false,
  hideRadio = false,
  voteCount,
  sx,
  ...rest
}: CampusVoicePollOptionProps) {
  const interactive = !hideRadio && !disabled;
  const resultText = voteCount === undefined ? `${percentage}%` : `${voteCountLabel(voteCount)} · ${percentage}%`;

  return (
    <Box
      component={hideRadio ? 'div' : 'label'}
      sx={[
        {
          display: 'block',
          border: 1.5,
          borderColor: selected ? 'primary.main' : 'divider',
          bgcolor: 'background.paper',
          borderRadius: '12px',
          pl: hideRadio ? 2 : 0.5,
          pr: 2,
          py: hideRadio ? 1.5 : 0.75,
          cursor: interactive ? 'pointer' : 'default',
          transition: 'border-color 150ms',
          '&:hover': interactive && !selected ? { borderColor: 'ink.200' } : undefined,
          '&:has(input:focus-visible)': { outline: 2, outlineColor: 'secondary.main', outlineOffset: 2 },
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
      {...rest}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: hideRadio ? 1.5 : 0.5 }}>
        {!hideRadio && <Radio value={value} disabled={disabled} color="secondary" />}
        <Typography
          component="span"
          variant="body1"
          sx={{
            flex: 1,
            minWidth: 0,
            fontWeight: selected ? 600 : 400,
            color: disabled && !selected && !hideRadio ? 'text.secondary' : 'text.primary',
          }}
        >
          {label}
        </Typography>
        {showResults && (
          <Typography component="span" variant="subtitle1" sx={{ flexShrink: 0, fontVariantNumeric: 'tabular-nums' }}>
            {resultText}
          </Typography>
        )}
      </Box>
      {showResults && (
        <LinearProgress
          variant="determinate"
          value={percentage}
          aria-label={`${label}: ${resultText}`}
          sx={{
            ml: hideRadio ? 0 : 1.5,
            mt: hideRadio ? 1 : 0,
            mb: hideRadio ? 0 : 1,
            '& .MuiLinearProgress-bar': { bgcolor: selected ? 'primary.main' : 'ink.300' },
          }}
        />
      )}
    </Box>
  );
}
