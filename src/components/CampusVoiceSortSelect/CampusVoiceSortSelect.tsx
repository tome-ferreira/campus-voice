import { CampusVoiceSelect, type CampusVoiceSelectOption, type CampusVoiceSelectProps } from '../CampusVoiceSelect';

export type CampusVoiceSortOption<T extends string> = CampusVoiceSelectOption<T>;

export type CampusVoiceSortSelectProps<T extends string> = Omit<CampusVoiceSelectProps<T>, 'label'> & {
  label?: string;
};

/** `CampusVoiceSelect` com a label "Ordenar por". */
export function CampusVoiceSortSelect<T extends string>({ label = 'Ordenar por', ...rest }: CampusVoiceSortSelectProps<T>) {
  return <CampusVoiceSelect label={label} {...rest} />;
}
