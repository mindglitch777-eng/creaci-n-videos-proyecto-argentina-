import {z} from 'zod';

// Una escena es {tipo, ...props}. Los props de cada tipo están en src/scenes/registry.tsx.
export const escenaSchema = z
  .object({
    tipo: z.string(),
    entrada: z.enum(['zoom', 'deslizar', 'blur', 'latigazo', 'ninguna', 'fija']).optional(),
    enTelefono: z.boolean().optional(),
  })
  .passthrough();

export const tramoSchema = z.object({
  id: z.string(),
  beat: z.string().optional(), // golpe, giro, promesa, mapa, ráfaga, lo más loco, prueba, cierre
  vo: z.string(),
  segundos: z.number().positive(), // duración estimada; si hay voz generada manda la voz
  escena: escenaSchema,
});

export const videoSchema = z.object({
  id: z.string(),
  titulo: z.string(),
  grupo: z.string().optional(),
  palabraClave: z.string(),
  resaltar: z.array(z.string()).default([]), // palabras que se pintan con el acento en subtítulos
  acento: z.string().optional(),
  subtitulos: z.boolean().default(true),
  subtitulosAbajo: z.number().optional(), // distancia del subtítulo al borde inferior (px); por defecto la zona segura
  estilo: z.enum(['sobrio', 'futurista', 'pro']).default('sobrio'), // futurista: fondo espacial, HUD, destellos y glitch en cada corte
  tramos: z.array(tramoSchema).min(1),
});

export type Escena = z.infer<typeof escenaSchema>;
export type Tramo = z.infer<typeof tramoSchema>;
export type VideoData = z.infer<typeof videoSchema>;

// Lo que escribe tts/generar_voz.py en public/voz/<id>/timeline.json
export type Timeline = {
  audio: string; // ruta dentro de public/
  tramos: {id: string; inicioMs: number; finMs: number}[];
  palabras: {text: string; startMs: number; endMs: number}[];
};
