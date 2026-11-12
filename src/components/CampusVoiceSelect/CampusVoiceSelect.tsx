import MenuItem from '@mui/material/MenuItem';
import TextField, { type TextFieldProps } from '@mui/material/TextField';

export interface CampusVoiceSelectOption<T extends string> {
  value: T;
  label: string;
}

export type CampusVoiceSelectProps<T extends string> = Omit<
  TextFieldProps,
  'select' | 'value' | 'onChange' | 'children' | 'label'
> & {
  /** Label visível (obrigatória). */
  label: string;
  options: CampusVoiceSelectOption<T>[];
  value: T;
  onChange: (value: T) => void;
};

/** Select pequeno e genérico (ordenação, filtros). */
export function CampusVoiceSelect<T extends string>({ options, value, onChange, sx, ...rest }: CampusVoiceSelectProps<T>) {
  return (
    <TextField
      select
      size="small"
      value={value}
      fullWidth={false}
      onChange={(event) => onChange(event.target.value as T)}
      sx={[{ minWidth: 160 }, ...(Array.isArray(sx) ? sx : [sx])]}
      {...rest}
    >
      {options.map((option) => (
        <MenuItem key={option.value} value={option.value} sx={{ minHeight: 44 }}>
          {option.label}
        </MenuItem>
      ))}
    </TextField>
  );
}
