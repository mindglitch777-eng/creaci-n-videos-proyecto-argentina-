import React, {useMemo} from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig} from 'remotion';
import {createTikTokStyleCaptions, type Caption} from '@remotion/captions';
import {pop} from '../lib/anim';
import {theme} from '../theme';

const limpiar = (w: string) => w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');

// Subtítulos palabra por palabra (estilo TikTok). La palabra que suena se agranda y las de `resaltar` van en acento.
export const Subtitulos: React.FC<{captions: Caption[]; resaltar: string[]; acento?: string; abajo?: number}> = ({captions, resaltar, acento = theme.color.acento, abajo}) => {
  const {fps} = useVideoConfig();
  const {pages} = useMemo(() => createTikTokStyleCaptions({captions, combineTokensWithinMilliseconds: 900}), [captions]);
  const set = useMemo(() => new Set(resaltar.map(limpiar)), [resaltar]);

  return (
    <AbsoluteFill>
      {pages.map((page, i) => {
        const desde = Math.round((page.startMs / 1000) * fps);
        const sig = pages[i + 1];
        const hasta = sig ? Math.round((sig.startMs / 1000) * fps) : desde + Math.round((page.durationMs / 1000) * fps) + 15;
        if (hasta <= desde) return null;
        return (
          <Sequence key={i} from={desde} durationInFrames={hasta - desde} layout="none">
            <Pagina page={page} set={set} acento={acento} abajo={abajo} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};

const Pagina: React.FC<{page: ReturnType<typeof createTikTokStyleCaptions>['pages'][number]; set: Set<string>; acento: string; abajo?: number}> = ({page, set, acento, abajo}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const ahoraMs = page.startMs + (frame / fps) * 1000;
  const entrada = pop(frame, fps, 0, 260);
  return (
    <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: abajo ?? theme.seguro.abajo + 40}}>
      <div style={{transform: `scale(${0.85 + 0.15 * entrada})`, fontFamily: theme.fuente, fontWeight: 900, fontSize: 84, textTransform: 'uppercase', textAlign: 'center', maxWidth: 940, lineHeight: 1.1, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', columnGap: 38, letterSpacing: -2, WebkitTextStroke: '10px #000', paintOrder: 'stroke fill'}}>
        {page.tokens.map((t, i) => {
          const activa = t.fromMs <= ahoraMs && t.toMs > ahoraMs;
          const destacada = set.has(limpiar(t.text));
          return (
            <span key={i} style={{color: destacada ? acento : activa ? theme.color.acento2 : 'white', display: 'inline-block', transform: activa ? 'scale(1.12)' : 'none', whiteSpace: 'nowrap'}}>
              {t.text.trim()}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// Sin voz generada todavía: reparte las palabras del VO de forma pareja en el tramo (para previsualizar).
export const captionsAproximadas = (tramos: {vo: string; inicioMs: number; finMs: number}[]): Caption[] =>
  tramos.flatMap(({vo, inicioMs, finMs}) => {
    const palabras = vo.replace(/["“”]/g, '').split(/\s+/).filter(Boolean);
    const paso = (finMs - inicioMs) / Math.max(1, palabras.length);
    return palabras.map((w, i) => ({
      text: (i === 0 ? '' : ' ') + w,
      startMs: inicioMs + paso * i,
      endMs: inicioMs + paso * (i + 1),
      timestampMs: inicioMs + paso * (i + 0.5),
      confidence: null,
    }));
  });
