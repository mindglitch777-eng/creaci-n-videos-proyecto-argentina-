import React from 'react';
import {Composition, Folder} from 'remotion';
import {Video, calcularMetadata, type VideoProps} from './Video';
import {videos, catalogoEstilos} from './videos';
import {theme} from './theme';
import {R01v2, metadataR01, type R01Props} from './cine/r01v2';
import {F01} from './cine/f01';
import {F02} from './cine/f02';
import {metaDe, type PropsTL} from './cine/kit2';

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
    <Folder name="cine">
      <Composition id="r01-ranking-ias-v2" component={R01v2} width={theme.ancho} height={theme.alto} fps={theme.fps} durationInFrames={300} defaultProps={{timeline: null} as R01Props} calculateMetadata={metadataR01} />
      <Composition id="f01-la-fabrica" component={F01} width={theme.ancho} height={theme.alto} fps={theme.fps} durationInFrames={300} defaultProps={{timeline: null} as PropsTL} calculateMetadata={metaDe('f01-la-fabrica')} />
      <Composition id="f02-mientras-dormias" component={F02} width={theme.ancho} height={theme.alto} fps={theme.fps} durationInFrames={300} defaultProps={{timeline: null} as PropsTL} calculateMetadata={metaDe('f02-mientras-dormias')} />
    </Folder>
    <Folder name="herramientas">{comp(catalogoEstilos)}</Folder>
  </>
);
