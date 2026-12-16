import type {VideoData} from './schema';
import catalogo from '../content/catalogo-estilos.json';
import a3 from '../content/videos/a3-peluqueria-24h.json';
import a3v2 from '../content/videos/a3-peluqueria-24h-v2.json';
import a3v4 from '../content/videos/a3-peluqueria-24h-v4.json';

// Cada guion nuevo: agregá el import y sumalo a la lista. Aparece solo en Remotion Studio.
export const videos = [a3v4, a3v2, a3] as unknown as VideoData[];
export const catalogoEstilos = catalogo as unknown as VideoData;
