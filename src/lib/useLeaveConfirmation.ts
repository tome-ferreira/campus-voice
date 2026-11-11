'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

export interface LeaveConfirmation {
  /** Há uma saída à espera de confirmação? */
  open: boolean;
  /** Sai mesmo (navega para o destino pendente). */
  confirm: () => void;
  /** Fica na página. */
  cancel: () => void;
}

/**
 * Pede confirmação antes de sair de uma página com alterações por guardar.
 * Enquanto `enabled` for `true`, interceta os cliques em links internos (voltar, bottom nav,
 * navegação lateral, ...) e o fecho/recarregamento do separador.
 *
 * TODO: o App Router não expõe eventos de navegação, por isso o botão "voltar" do browser
 * (ou gestos de voltar) não é intercetado.
 */
export function useLeaveConfirmation(enabled: boolean): LeaveConfirmation {
  const router = useRouter();
  const [pendingHref, setPendingHref] = useState<string | null>(null);

  useEffect(() => {
    if (!enabled) return;

    const onBeforeUnload = (event: BeforeUnloadEvent) => event.preventDefault();

    // fase de captura no document: corre antes dos handlers do React/next/link
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const anchor = (event.target as Element | null)?.closest?.('a[href]');
      if (!(anchor instanceof HTMLAnchorElement) || anchor.target === '_blank' || anchor.hasAttribute('download')) return;

      const url = new URL(anchor.href);
      if (url.origin !== window.location.origin) return;
      if (url.pathname === window.location.pathname && url.search === window.location.search) return;

      event.preventDefault();
      event.stopPropagation();
      setPendingHref(`${url.pathname}${url.search}${url.hash}`);
    };

    window.addEventListener('beforeunload', onBeforeUnload);
    document.addEventListener('click', onClick, true);
    return () => {
      window.removeEventListener('beforeunload', onBeforeUnload);
      document.removeEventListener('click', onClick, true);
    };
  }, [enabled]);

  return {
    open: pendingHref !== null,
    confirm: () => {
      if (pendingHref) router.push(pendingHref);
      setPendingHref(null);
    },
    cancel: () => setPendingHref(null),
  };
}
