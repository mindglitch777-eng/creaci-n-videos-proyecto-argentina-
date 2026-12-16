import {loadFont} from '@remotion/fonts';
import {staticFile} from 'remotion';

// Fuentes locales (public/fuentes, licencia OFL): el render no depende de internet.
loadFont({family: 'Inter', url: staticFile('fuentes/Inter.woff2'), weight: '100 900'});
loadFont({family: 'JetBrains Mono', url: staticFile('fuentes/JetBrainsMono.woff2'), weight: '100 800'});

// Identidad visual de "Claude en Acción". Cambiá acá y cambia en todos los videos.
export const theme = {
  ancho: 1080,
  alto: 1920,
  fps: 30,
  fuente: 'Inter, sans-serif',
  fuenteMono: "'JetBrains Mono', monospace",
  color: {
    fondo: '#0A0A0F',
    fondo2: '#16131F',
    panel: '#1C1A24',
    panelBorde: 'rgba(255,255,255,0.08)',
    texto: '#F5F3EE',
    textoSuave: 'rgba(245,243,238,0.6)',
    acento: '#FF7A3D',
    acento2: '#FFC857',
    ok: '#2ED47A',
    error: '#FF4D4D',
    info: '#5B8CFF',
  },
  radio: 36,
  // Zona segura para TikTok/Reels: evitá poner info clave arriba de 220 px ni abajo de 1920-420.
  seguro: {arriba: 220, abajo: 420, lados: 70},
};

export type Theme = typeof theme;
