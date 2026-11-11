/** Medidas de layout partilhadas (sem 'use client', para poderem ser usadas em server components). */
export const LAYOUT = {
  /** Largura máxima do contentor mobile. */
  maxWidth: 480,
  /** Altura da bottom navigation (sem a safe area). */
  bottomNavHeight: 64,
} as const;
