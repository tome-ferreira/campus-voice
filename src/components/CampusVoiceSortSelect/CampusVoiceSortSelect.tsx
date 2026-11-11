import MenuItem from '@mui/material/MenuItem';
import TextField, { type TextFieldProps } from '@mui/material/TextField';

export interface CampusVoiceSortOption<T extends string> {
  value: T;
  label: string;
}

export type CampusVoiceSortSelectProps<T extends string> = Omit<
  TextFieldProps,
  'select' | 'value' | 'onChange' | 'children'
> & {
  options: CampusVoiceSortOption<T>[];
  value: T;
  onChange: (value: T) => void;
};

/** Select pequeno e genérico para ordenar listas. */
export function CampusVoiceSortSelect<T extends string>({
  options,
  value,
  onChange,
  label = 'Ordenar por',
  sx,
  ...rest
}: CampusVoiceSortSelectProps<T>) {
  return (
    <TextField
      select
      size="small"
      label={label}
      value={value}
      fullWidth={false}
      onChange={(event) => onChange(event.target.value as T)}
      sx={[{ minWidth: 176 }, ...(Array.isArray(sx) ? sx : [sx])]}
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
