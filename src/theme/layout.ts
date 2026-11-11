/**
 * Medidas de layout partilhadas (sem 'use client', para poderem ser usadas em server components).
 * "Desktop" = breakpoint `md` (≥ 900px): navegação lateral em vez de bottom nav e conteúdo mais largo.
 */
export const LAYOUT = {
  /** Largura máxima do conteúdo em mobile. */
  maxWidth: 480,
  /** Largura máxima do conteúdo em desktop. */
  desktopMaxWidth: 720,
  /** Altura da bottom navigation (sem a safe area). Só existe em mobile. */
  bottomNavHeight: 64,
  /** Largura da navegação lateral. Só existe em desktop. */
  sideNavWidth: 248,
} as const;
