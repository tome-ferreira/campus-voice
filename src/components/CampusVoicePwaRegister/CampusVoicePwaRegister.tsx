'use client';

import { useEffect } from 'react';

/** Regista o service worker da PWA (`public/sw.js`) quando a app abre no browser. */
export function CampusVoicePwaRegister() {
  useEffect(() => {
    if (!('serviceWorker' in navigator)) return;

    navigator.serviceWorker.register('/sw.js').catch((erro) => {
      console.error('Não foi possível registar o service worker.', erro);
    });
  }, []);

  return null;
}
