import Box, { type BoxProps } from '@mui/material/Box';
import LinearProgress from '@mui/material/LinearProgress';
import Radio from '@mui/material/Radio';
import Typography from '@mui/material/Typography';
import type { PollOption } from '@/types';

export type CampusVoicePollOptionProps = Omit<BoxProps, 'children'> & {
  /** Opção como vem da API. Os resultados só aparecem se a API os enviar. */
  option: PollOption;
  selected: boolean;
  disabled?: boolean;
  /** Só resultados (sem radio): usado em `CampusVoicePollResults`. */
  hideRadio?: boolean;
};

/**
 * Opção de uma votação: radio + label e, quando a API envia resultados, percentagem (e nº de votos) + barra.
 * Usar dentro de `CampusVoicePollOptionList`. Com `hideRadio` é só uma linha de resultados.
 */
export function CampusVoicePollOption({ option, selected, disabled = false, hideRadio = false, sx, ...rest }: CampusVoicePollOptionProps) {
  const interactive = !hideRadio && !disabled;
  const showResults = option.percentage !== undefined;
  const resultText = [option.voteCountLabel, option.percentageLabel].filter(Boolean).join(' · ');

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
        {!hideRadio && <Radio value={option.id} disabled={disabled} color="secondary" />}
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
          {option.label}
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
          value={option.percentage}
          aria-label={`${option.label}: ${resultText}`}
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
