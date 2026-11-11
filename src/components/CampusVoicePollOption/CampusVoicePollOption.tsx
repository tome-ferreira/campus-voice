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
};

/** Opção de uma votação: radio + label + percentagem + barra. Usar dentro de `CampusVoicePollOptionList`. */
export function CampusVoicePollOption({
  value,
  label,
  percentage,
  selected,
  showResults,
  disabled = false,
  sx,
  ...rest
}: CampusVoicePollOptionProps) {
  return (
    <Box
      component="label"
      sx={[
        {
          display: 'block',
          border: 1.5,
          borderColor: selected ? 'primary.main' : 'divider',
          bgcolor: 'background.paper',
          borderRadius: '12px',
          pl: 0.5,
          pr: 2,
          py: 0.75,
          cursor: disabled ? 'default' : 'pointer',
          transition: 'border-color 150ms',
          '&:hover': disabled || selected ? undefined : { borderColor: 'ink.200' },
          '&:has(input:focus-visible)': { outline: 2, outlineColor: 'secondary.main', outlineOffset: 2 },
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
      {...rest}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
        <Radio value={value} disabled={disabled} color="secondary" />
        <Typography
          component="span"
          variant="body1"
          sx={{ flex: 1, fontWeight: selected ? 600 : 400, color: disabled && !selected ? 'text.secondary' : 'text.primary' }}
        >
          {label}
        </Typography>
        {showResults && (
          <Typography component="span" variant="subtitle1" sx={{ fontVariantNumeric: 'tabular-nums' }}>
            {percentage}%
          </Typography>
        )}
      </Box>
      {showResults && (
        <LinearProgress
          variant="determinate"
          value={percentage}
          aria-label={`${label}: ${percentage}% dos votos`}
          sx={{ ml: 1.5, mb: 1, '& .MuiLinearProgress-bar': { bgcolor: selected ? 'primary.main' : 'ink.300' } }}
        />
      )}
    </Box>
  );
}
