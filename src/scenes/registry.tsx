import React from 'react';
import {AbsoluteFill} from 'remotion';
import type {Escena} from '../schema';
import {theme} from '../theme';
import {heroes} from '../heroes';
import {Agenda, Barras, Chat, Checklist, Comentario, ContadorEscena, Interruptores, Notificaciones, Pasos, Sello, Titular} from './basicas';

// Tipos de escena disponibles para usar en los guiones (content/videos/*.json).
export const escenas: Record<string, React.FC<any>> = {
  titular: Titular, // {texto, estilo: pop|golpe|subir|maquina|estirar, resaltar[], antetitulo}
  contador: ContadorEscena, // {hasta, desde, prefijo, sufijo, etiqueta, estilo: suave|tragamonedas}
  checklist: Checklist, // {titulo, items[]}
  interruptores: Interruptores, // {titulo, items[]}
  chat: Chat, // {titulo, mensajes[{de: usuario|claude|cliente, texto}]}  (ideal con enTelefono: true)
  notificaciones: Notificaciones, // {items[{app, titulo, texto}]}
  sello: Sello, // {texto, debajo, color}
  pasos: Pasos, // {pasos[]}
  barras: Barras, // {titulo, barras[{label, valor, destacada}], sufijo}
  agenda: Agenda, // {dias[], horas[], huecos[[dia,hora]], llenar}
  comentario: Comentario, // {palabra, arriba}
};

export const RenderEscena: React.FC<{escena: Escena; duracion: number; acento: string}> = ({escena, duracion, acento}) => {
  const {tipo, entrada: _e, enTelefono: _t, ...props} = escena as Escena & Record<string, unknown>;
  const Comp = tipo === 'heroe' ? heroes[String(props.heroe)] : escenas[tipo];
  if (!Comp) {
    return (
      <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', color: theme.color.error, fontSize: 50, fontFamily: theme.fuente}}>
        Escena desconocida: {tipo} {tipo === 'heroe' ? String(props.heroe) : ''}
      </AbsoluteFill>
    );
  }
  return <Comp {...props} duracion={duracion} acento={acento} />;
};
