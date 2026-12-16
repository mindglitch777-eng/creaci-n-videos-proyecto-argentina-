import type React from 'react';
import {RelojCuentaRegresiva} from './RelojCuentaRegresiva';

// Escenas héroe a medida. En el JSON: {"tipo": "heroe", "heroe": "reloj-24h", ...props}
export const heroes: Record<string, React.FC<any>> = {
  'reloj-24h': RelojCuentaRegresiva,
};
