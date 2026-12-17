import React from 'react';
import {Composition, Folder} from 'remotion';
import {Video, calcularMetadata, type VideoProps} from './Video';
import {videos, catalogoEstilos} from './videos';
import {theme} from './theme';
import {R01v2, metadataR01, type R01Props} from './cine/r01v2';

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
    </Folder>
    <Folder name="herramientas">{comp(catalogoEstilos)}</Folder>
  </>
);
