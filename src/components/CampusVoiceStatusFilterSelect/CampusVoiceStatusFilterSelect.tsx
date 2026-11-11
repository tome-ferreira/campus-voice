import { SUGGESTION_STATUS_OPTIONS } from '@/lib/listParams';
import type { SuggestionStatusFilter } from '@/types';
import { CampusVoiceSelect, type CampusVoiceSelectProps } from '../CampusVoiceSelect';

export type CampusVoiceStatusFilterSelectProps = Omit<
  CampusVoiceSelectProps<SuggestionStatusFilter>,
  'label' | 'options' | 'value'
> & {
  label?: string;
  /** Por defeito "Em aberto". */
  value?: SuggestionStatusFilter;
};

/** Filtro de estado das sugestões: "Em aberto" (por defeito) / "Aplicadas" / "Todas". */
export function CampusVoiceStatusFilterSelect({ label = 'Estado', value = 'open', ...rest }: CampusVoiceStatusFilterSelectProps) {
  return <CampusVoiceSelect label={label} options={SUGGESTION_STATUS_OPTIONS} value={value} {...rest} />;
}
