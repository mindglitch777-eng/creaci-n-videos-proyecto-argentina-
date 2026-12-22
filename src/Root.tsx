import {SerieI, SERIE_I, metaI} from './historieta/serie';
import {H1} from './historieta/h1';
import {H2} from './historieta/h2';
import {H3} from './historieta/h3';
import {D1} from './historieta/d1';
import {V2, V2Portada} from './cine/v2';
import {V1, V1Portada} from './cine/v1';
import {V3, V3Portada} from './cine/v3';
import {V4, V4Portada} from './cine/v4';
import {Still} from 'remotion';
import React from 'react';
import {Composition, Folder} from 'remotion';
import {Video, calcularMetadata, type VideoProps} from './Video';
import {videos, catalogoEstilos} from './videos';
import {theme} from './theme';
import {R01v2, metadataR01, type R01Props} from './cine/r01v2';
import {F01} from './cine/f01';
import {F02} from './cine/f02';
import {O01} from './cine/o01';
import {O02} from './cine/o02';
import {O03} from './cine/o03';
import {O04} from './cine/o04';
import {O05} from './cine/o05';
import {metaDe, type PropsTL} from './cine/kit2';
import {Y02, metadataY02} from './cine/y02';
import {Y03, metadataY03} from './cine/y03';
import {Z01} from './cine/z01';
import {metaZ} from './cine/zcomun';
import {Z10} from './cine/z10';
import {Z09} from './cine/z09';
import {Z08} from './cine/z08';
import {Z07} from './cine/z07';
import {Z06} from './cine/z06';
import {Z05} from './cine/z05';
import {Z04} from './cine/z04';
import {Z03} from './cine/z03';
import {Z02} from './cine/z02';
import {E01, metadataE01, type E01Props} from './cine/e01';
import {K01v2, metadataK01, type K01Props} from './cine/k01v2';
import {CodigosCine, metadataCodigos, propsDesdeGuion} from './cine/codigos';
import gc01 from '../content/videos/c01-diez-codigos.json';
import gc02 from '../content/videos/c02-codigos-inmobiliaria.json';
import gc03 from '../content/videos/c03-codigos-gastronomia.json';

const comp = (data: VideoProps['data']) => (
  <Composition
    key={data.id}
    id={data.id}
    component={Video}
    width={theme.ancho}
    height={theme.alto}
    fps={theme.fps}
    durationInFrames={300}
    defaultProps={{data, timeline: null} as VideoProps}
    calculateMetadata={calcularMetadata}
  />
);

export const Root: React.FC = () => (
  <>
    <Folder name="campania">{videos.map(comp)}</Folder>
    <Folder name="serie-instagram">{SERIE_I.map((x) => <Composition key={x.id} id={x.id} component={SerieI} width={theme.ancho} height={theme.alto} fps={60} durationInFrames={600} defaultProps={{...x, timeline: null, meta: null}} calculateMetadata={metaI} />)}</Folder>
    <Folder name="cine">
      <Composition id="h1-antes-de-las-doce" component={H1} width={theme.ancho} height={theme.alto} fps={theme.fps} durationInFrames={300} defaultProps={{timeline: null} as PropsTL} calculateMetadata={metaZ("v1-antes-de-las-doce")} />
      <Composition id="h2-soy-claude" component={H2} width={theme.ancho} height={theme.alto} fps={theme.fps} durationInFrames={300} defaultProps={{timeline: null} as PropsTL} calculateMetadata={metaZ("h2-soy-claude", -343)} />
      <Composition id="h3-como-lo-hago" component={H3} width={theme.ancho} height={theme.alto} fps={theme.fps} durationInFrames={300} defaultProps={{timeline: null} as PropsTL} calculateMetadata={metaZ("h3-como-lo-hago", -300)} />
      <Composition id="d1-haceme-viral" component={D1} width={theme.ancho} height={theme.alto} fps={theme.fps} durationInFrames={300} defaultProps={{timeline: null} as PropsTL} calculateMetadata={metaZ("d1-haceme-viral", -289)} />
      <Composition id="v1-antes-de-las-doce" component={V1} width={theme.ancho} height={theme.alto} fps={theme.fps} durationInFrames={300} defaultProps={{timeline: null} as PropsTL} calculateMetadata={metaZ("v1-antes-de-las-doce")} />
      <Still id="v1-antes-de-las-doce-portada" component={V1Portada} width={theme.ancho} height={theme.alto} />
      <Composition id="v2-codigos-foto" component={V2} width={theme.ancho} height={theme.alto} fps={theme.fps} durationInFrames={300} defaultProps={{timeline: null} as PropsTL} calculateMetadata={metaZ("v2-codigos-foto")} />
      <Still id="v2-codigos-foto-portada" component={V2Portada} width={theme.ancho} height={theme.alto} />
      <Composition id="v3-codigos-trampa" component={V3} width={theme.ancho} height={theme.alto} fps={theme.fps} durationInFrames={300} defaultProps={{timeline: null} as PropsTL} calculateMetadata={metaZ("v3-codigos-trampa")} />
      <Still id="v3-codigos-trampa-portada" component={V3Portada} width={theme.ancho} height={theme.alto} />
      <Composition id="v4-madrugada" component={V4} width={theme.ancho} height={theme.alto} fps={theme.fps} durationInFrames={300} defaultProps={{timeline: null} as PropsTL} calculateMetadata={metaZ("v4-madrugada")} />
      <Still id="v4-madrugada-portada" component={V4Portada} width={theme.ancho} height={theme.alto} />
      <Composition id="r01-ranking-ias-v2" component={R01v2} width={theme.ancho} height={theme.alto} fps={theme.fps} durationInFrames={300} defaultProps={{timeline: null} as R01Props} calculateMetadata={metadataR01} />
      <Composition id="f01-la-fabrica" component={F01} width={theme.ancho} height={theme.alto} fps={theme.fps} durationInFrames={300} defaultProps={{timeline: null} as PropsTL} calculateMetadata={metaDe('f01-la-fabrica')} />
      <Composition id="o01-piramide" component={O01} width={theme.ancho} height={theme.alto} fps={theme.fps} durationInFrames={300} defaultProps={{timeline: null} as PropsTL} calculateMetadata={metaDe('o01-piramide')} />
      <Composition id="o02-no-publiques" component={O02} width={theme.ancho} height={theme.alto} fps={theme.fps} durationInFrames={300} defaultProps={{timeline: null} as PropsTL} calculateMetadata={metaDe('o02-no-publiques')} />
      <Composition id="o03-jarvis" component={O03} width={theme.ancho} height={theme.alto} fps={theme.fps} durationInFrames={300} defaultProps={{timeline: null} as PropsTL} calculateMetadata={metaDe('o03-jarvis')} />
      <Composition id="o04-te-escribe-primero" component={O04} width={theme.ancho} height={theme.alto} fps={theme.fps} durationInFrames={300} defaultProps={{timeline: null} as PropsTL} calculateMetadata={metaDe('o04-te-escribe-primero')} />
      <Composition id="o05-mercado" component={O05} width={theme.ancho} height={theme.alto} fps={theme.fps} durationInFrames={300} defaultProps={{timeline: null} as PropsTL} calculateMetadata={metaDe('o05-mercado')} />
      <Composition id="f02-mientras-dormias" component={F02} width={theme.ancho} height={theme.alto} fps={theme.fps} durationInFrames={300} defaultProps={{timeline: null} as PropsTL} calculateMetadata={metaDe('f02-mientras-dormias')} />
      <Composition id="y02-piramide-comunidad" component={Y02} width={theme.ancho} height={theme.alto} fps={theme.fps} durationInFrames={300} defaultProps={{timeline: null} as PropsTL} calculateMetadata={metadataY02} />
      <Composition id="y03-piramide-v2" component={Y03} width={theme.ancho} height={theme.alto} fps={theme.fps} durationInFrames={300} defaultProps={{timeline: null} as PropsTL} calculateMetadata={metadataY03} />
      <Composition id="z01-curso-estafa" component={Z01} width={theme.ancho} height={theme.alto} fps={theme.fps} durationInFrames={300} defaultProps={{timeline: null} as PropsTL} calculateMetadata={metaZ("z01-curso-estafa")} />
      <Composition id="z10-prompt-prohibido" component={Z10} width={theme.ancho} height={theme.alto} fps={theme.fps} durationInFrames={300} defaultProps={{timeline: null} as PropsTL} calculateMetadata={metaZ("z10-prompt-prohibido")} />
      <Composition id="z09-sobrino" component={Z09} width={theme.ancho} height={theme.alto} fps={theme.fps} durationInFrames={300} defaultProps={{timeline: null} as PropsTL} calculateMetadata={metaZ("z09-sobrino")} />
      <Composition id="z08-mientras-dormias" component={Z08} width={theme.ancho} height={theme.alto} fps={theme.fps} durationInFrames={300} defaultProps={{timeline: null} as PropsTL} calculateMetadata={metaZ("z08-mientras-dormias")} />
      <Composition id="z07-limite" component={Z07} width={theme.ancho} height={theme.alto} fps={theme.fps} durationInFrames={300} defaultProps={{timeline: null} as PropsTL} calculateMetadata={metaZ("z07-limite")} />
      <Composition id="z06-quedarse-atras" component={Z06} width={theme.ancho} height={theme.alto} fps={theme.fps} durationInFrames={300} defaultProps={{timeline: null} as PropsTL} calculateMetadata={metaZ("z06-quedarse-atras")} />
      <Composition id="z05-nadie-te-dice" component={Z05} width={theme.ancho} height={theme.alto} fps={theme.fps} durationInFrames={300} defaultProps={{timeline: null} as PropsTL} calculateMetadata={metaZ("z05-nadie-te-dice")} />
      <Composition id="z04-deja-chatgpt" component={Z04} width={theme.ancho} height={theme.alto} fps={theme.fps} durationInFrames={300} defaultProps={{timeline: null} as PropsTL} calculateMetadata={metaZ("z04-deja-chatgpt")} />
      <Composition id="z03-mato-computadora" component={Z03} width={theme.ancho} height={theme.alto} fps={theme.fps} durationInFrames={300} defaultProps={{timeline: null} as PropsTL} calculateMetadata={metaZ("z03-mato-computadora")} />
      <Composition id="z02-noventa-y-siete" component={Z02} width={theme.ancho} height={theme.alto} fps={theme.fps} durationInFrames={300} defaultProps={{timeline: null} as PropsTL} calculateMetadata={metaZ("z02-noventa-y-siete")} />
      <Composition id="e01-empleados-robot" component={E01} width={theme.ancho} height={theme.alto} fps={theme.fps} durationInFrames={300} defaultProps={{timeline: null} as E01Props} calculateMetadata={metadataE01} />
      <Composition id="k01-mato-la-compu-v2" component={K01v2} width={theme.ancho} height={theme.alto} fps={theme.fps} durationInFrames={300} defaultProps={{timeline: null} as K01Props} calculateMetadata={metadataK01} />
      {[gc01, gc02, gc03].map((d) => (
        <Composition key={d.id} id={`${d.id}-cine`} component={CodigosCine} width={theme.ancho} height={theme.alto} fps={theme.fps} durationInFrames={300} defaultProps={propsDesdeGuion(d as never)} calculateMetadata={metadataCodigos} />
      ))}
    </Folder>
    <Folder name="herramientas">{comp(catalogoEstilos)}</Folder>
  </>
);
