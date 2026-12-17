import React from 'react';
import {Composition, Folder} from 'remotion';
import {Video, calcularMetadata, type VideoProps} from './Video';
import {videos, catalogoEstilos} from './videos';
import {theme} from './theme';
import {R01v2, metadataR01, type R01Props} from './cine/r01v2';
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
    <Folder name="cine">
      <Composition id="r01-ranking-ias-v2" component={R01v2} width={theme.ancho} height={theme.alto} fps={theme.fps} durationInFrames={300} defaultProps={{timeline: null} as R01Props} calculateMetadata={metadataR01} />
      <Composition id="e01-empleados-robot" component={E01} width={theme.ancho} height={theme.alto} fps={theme.fps} durationInFrames={300} defaultProps={{timeline: null} as E01Props} calculateMetadata={metadataE01} />
      <Composition id="k01-mato-la-compu-v2" component={K01v2} width={theme.ancho} height={theme.alto} fps={theme.fps} durationInFrames={300} defaultProps={{timeline: null} as K01Props} calculateMetadata={metadataK01} />
      {[gc01, gc02, gc03].map((d) => (
        <Composition key={d.id} id={`${d.id}-cine`} component={CodigosCine} width={theme.ancho} height={theme.alto} fps={theme.fps} durationInFrames={300} defaultProps={propsDesdeGuion(d as never)} calculateMetadata={metadataCodigos} />
      ))}
    </Folder>
    <Folder name="herramientas">{comp(catalogoEstilos)}</Folder>
  </>
);
