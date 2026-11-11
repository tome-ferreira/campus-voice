import RadioGroup, { type RadioGroupProps } from '@mui/material/RadioGroup';
import type { PollOption } from '@/types';
import { CampusVoicePollOption } from '../CampusVoicePollOption';

export type CampusVoicePollOptionListProps = Omit<RadioGroupProps, 'value' | 'onChange' | 'children'> & {
  options: PollOption[];
  /** Id da opção escolhida (`null` = nenhuma). */
  value: string | null;
  onChange: (optionId: string) => void;
  showResults: boolean;
  disabled?: boolean;
};

/** Lista de opções de escolha única de uma votação. */
export function CampusVoicePollOptionList({
  options,
  value,
  onChange,
  showResults,
  disabled = false,
  sx,
  ...rest
}: CampusVoicePollOptionListProps) {
  return (
    <RadioGroup
      value={value ?? ''}
      onChange={(_, optionId) => onChange(optionId)}
      sx={[{ gap: 1.5 }, ...(Array.isArray(sx) ? sx : [sx])]}
      {...rest}
    >
      {options.map((option) => (
        <CampusVoicePollOption
          key={option.id}
          value={option.id}
          label={option.label}
          percentage={option.percentage}
          selected={value === option.id}
          showResults={showResults}
          disabled={disabled}
        />
      ))}
    </RadioGroup>
  );
}
