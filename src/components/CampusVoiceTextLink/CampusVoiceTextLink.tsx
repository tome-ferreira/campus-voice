import NextLink from 'next/link';
import Link, { type LinkProps } from '@mui/material/Link';
import type { DOMAttributes, ReactNode } from 'react';

export type CampusVoiceTextLinkProps = Omit<
  LinkProps,
  keyof DOMAttributes<HTMLAnchorElement> | 'href' | 'component' | 'type' | 'ref'
> & {
  children?: ReactNode;
  /** Destino. Sem `href` o link comporta-se como botão (usa `onClick`). */
  href?: string;
  onClick?: () => void;
  disabled?: boolean;
};

/** Link de texto (navegação com next/link) ou ação de texto como "Reenviar". */
export function CampusVoiceTextLink({ href, onClick, disabled = false, sx, ...rest }: CampusVoiceTextLinkProps) {
  if (href) {
    return <Link component={NextLink} href={href} onClick={onClick} sx={sx} {...rest} />;
  }
  return (
    <Link
      component="button"
      type="button"
      onClick={onClick}
      disabled={disabled}
      sx={[
        { verticalAlign: 'baseline', font: 'inherit', fontWeight: 600 },
        disabled && { color: 'text.disabled', textDecorationColor: 'currentColor', cursor: 'default' },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
      {...rest}
    />
  );
}
