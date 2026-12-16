import type React from 'react';
import {RelojCuentaRegresiva} from './RelojCuentaRegresiva';
import {Agentes, Cerebro, CierreKit, Escaner, GiroRobot, GolpeRobot} from './robot';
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
  // personaje robot (heroes/robot.tsx)
  'golpe-robot': GolpeRobot,
  'giro-robot': GiroRobot,
  agentes: Agentes,
  escaner: Escaner,
  cerebro: Cerebro,
  'cierre-kit': CierreKit,
};
