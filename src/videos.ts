import type {VideoData} from './schema';
import catalogo from '../content/catalogo-estilos.json';
import v10 from '../content/videos/v10-contador-consultas.json';
import v08 from '../content/videos/v08-cinco-cartas.json';
import v06 from '../content/videos/v06-tarea-humana.json';
import v05 from '../content/videos/v05-limites.json';
import v02 from '../content/videos/v02-quien-subio-precios.json';
import v04 from '../content/videos/v04-rayos-x.json';
import v09 from '../content/videos/v09-whatsapp-mapa.json';
import v17 from '../content/videos/v17-equipo-whatsapp.json';
import v07 from '../content/videos/v07-enchufes.json';
import v14 from '../content/videos/v14-asistente.json';
import v11 from '../content/videos/v11-sin-presupuesto.json';
import v13 from '../content/videos/v13-cerrando-la-caja.json';
import v03 from '../content/videos/v03-equipo-claude.json';
import m4 from '../content/videos/m4-novato-vs-pro.json';
import m3 from '../content/videos/m3-cuarenta-pedidos.json';
import m2 from '../content/videos/m2-cerrando-la-caja.json';
import m1 from '../content/videos/m1-maquina-del-kit.json';
import a5 from '../content/videos/a5-falta-de-clientes.json';
import a4 from '../content/videos/a4-foto-vidriera.json';
import c1 from '../content/videos/c1-semana-contenido.json';
import a3 from '../content/videos/a3-peluqueria-24h.json';
import a3v2 from '../content/videos/a3-peluqueria-24h-v2.json';
import a3v4 from '../content/videos/a3-peluqueria-24h-v4.json';

// Cada guion nuevo: agregá el import y sumalo a la lista. Aparece solo en Remotion Studio.
export const videos = [v10, v08, v06, v05, v02, v04, v09, v17, v07, v14, v11, v13, v03, m4, m3, m2, m1, a5, a4, c1, a3v4, a3v2, a3] as unknown as VideoData[];
export const catalogoEstilos = catalogo as unknown as VideoData;
