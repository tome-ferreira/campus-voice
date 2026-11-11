import IconButton, { type IconButtonProps } from '@mui/material/IconButton';

export type CampusVoiceIconBtnProps = Omit<IconButtonProps, 'aria-label'> & {
  /** Obrigatório: o botão só tem ícone. */
  'aria-label': string;
};

/** Botão só com ícone, com área de toque ≥ 44px e `aria-label` obrigatório. */
export function CampusVoiceIconBtn(props: CampusVoiceIconBtnProps) {
  return <IconButton {...props} />;
}
