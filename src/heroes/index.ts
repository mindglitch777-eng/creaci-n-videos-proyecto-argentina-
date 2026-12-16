import type React from 'react';
import {RelojCuentaRegresiva} from './RelojCuentaRegresiva';
import {AgendaHolo, AntesDespues, CierreCTA, Embudo, Fabrica, GiroSello, GolpeNucleo, PasosOrbita, Radar, RedMensajes, Versus} from './futuro';

// Escenas héroe a medida. En el JSON: {"tipo": "heroe", "heroe": "reloj-24h", ...props}
export const heroes: Record<string, React.FC<any>> = {
  'reloj-24h': RelojCuentaRegresiva,
  // estilo futurista (heroes/futuro.tsx)
  'golpe-nucleo': GolpeNucleo,
  'giro-sello': GiroSello,
  versus: Versus,
  'pasos-orbita': PasosOrbita,
  radar: Radar,
  fabrica: Fabrica,
  'red-mensajes': RedMensajes,
  'agenda-holo': AgendaHolo,
  embudo: Embudo,
  'antes-despues': AntesDespues,
  'cierre-cta': CierreCTA,
};
