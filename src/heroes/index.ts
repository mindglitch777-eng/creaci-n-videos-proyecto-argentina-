import type React from 'react';
import {RelojCuentaRegresiva} from './RelojCuentaRegresiva';
import {Agentes, Cerebro, CierreKit, Escaner, GiroRobot, GolpeRobot} from './robot';
import {Calendario, FeedDesierto, FeedLleno, HookOrbita, Meta, Pava, Piezas, Tendencias} from './contenido';
import {Disparo, EscaneoVision, Estallido, Palta, Pedidos, PiezasCelular, VidrieraTriste} from './vidriera';
import {Fusion, KitAbre, MataAgenda, ResultadoAgenda, TarjetaModulo} from './agenda';
import {Compuerta, FotoEntra, MapaCompuertas, MaquinaFinal, Palanca} from './maquina';
import {CajaSplit} from './caja';
import {Avalancha, Cartero, Detective, Fotografo, Montania, Remate} from './dialogo';
import {Carrera, Compartir} from './carrera';
import {ArmaEquipo, CaeClaudio, Carpeta, EmpleadoMuestra, TicketSueldos} from './equipo';
import {CajaHistoria} from './caja2';
import {WAsesinato, WVelorio, WGiro, WMedianoche, WTsunami, WPegar, WArma, WEnviar, WArena, WDormir, WKit, WComunidad} from './funeral';
import {ProCodigos} from './pro6';
import {RankGancho, RankPuesto, RankPrimero} from './ranking';
import {SplitIG} from './split';
import {CodGancho, CodItem} from './codigos';
import {CelularHero} from './celular';
import {InstaHero} from './instagram';
import {ConfigHero} from './configura';
import {CartuchoGancho, CartuchoItem} from './cartuchos';
import {ProGancho} from './pro6';
import {ProTiempo} from './pro5';
import {ProPromesa, ProFormula, ProMuro} from './pro4';
import {ProMesa, ProRing} from './pro4';
import {ProResultados} from './pro3';
import {ProEscritorio, ProPOV, ProTres, ProRevelaPersona, ProCierrePersona} from './pro3';
import {ProGolpe, ProCaso, ProDespertar, ProRevelacion, ProMultiplica, ProFiltroHooks, ProCierre} from './pro2';
import {ProHook, ProCapas, ProTelefono} from './pro';
import {ResenasHook, PatronResena, ResenasFinal} from './resenas';
import {HoraHook, MedidaDia, CorteCinta, HoraFinal} from './costura';
import {AnioHook, Comparacion, BiciFinal} from './bici';
import {AbuelaHook, AudioPosteo, CuadernoPedidos, RecordatorioSabado, AbuelaFinal} from './abuela';
import {LunesHook, CaosLunes, ClasificaLunes, LunesFinal} from './dentista';
import {DuenoHook, HoraDueno, DevuelveLlaves} from './verduleria';
import {FugasHook, FugaArreglo, FugasFinal} from './fugas';
import {EntrevistaHook, PreguntaEntrevista, Contratado} from './entrevista';
import {DebateHook, TurnoDebate, VeredictoDebate} from './debate';
import {ClienteHook, PiensaCliente, RebobinaCliente} from './cerrajeria';
import {HeladoHook, BochaIdea, HeladoFinal} from './helado';
import {AsadoHook, RoundAsado, CunadoPregunta} from './asado';
import {VacacionesHook, PostalDia, VuelveNico} from './playa';
import {VidrieraHook, AntesVidriera, AgenteVidriera, GenteFrena} from './vidriera2';
import {AdvientoHook, PuertaMensaje, TrineoMensajes} from './navidad';
import {Circuito60} from './sesenta';
import {Droste, AgenteVideo, CodigoEscena, BotonAprobar} from './meta';
import {SabadoLleno, MartesVacio, PlanMartes, MartesSiguiente} from './martes';
import {MitoGigante, MitoLaboratorio, RealidadPaso} from './mito';
import {ContadorLocal, PalancaConsultas, SigueSumando} from './contador';
import {AbanicoCartas, NaipeVuelta, AnchoEspadas} from './cartas';
import {ConcursoHook, TareaReto, ResultadoHonesto} from './humano';
import {LimiteGolpe, TrucoBateria, BateriaLlena} from './limites';
import {Interrogatorio, Confesion, Pizarron, RemateFiesta} from './precios';
import {RayosX, FallaZoom, RecetaKit} from './rayosx';
import {MapaBurbujas, PasoCampania, VuelvenRespuestas} from './mapawsp';
import {DuenoPlaza, DudaRobot, NingunoSinPreguntar} from './whatsequipo';
import {TableroEnchufes, TodoEnchufado} from './enchufes';
import {AsistenteHook, TurboTarea, FrenoPregunta} from './asistente';
import {AmorSinPlata, PresentaLavadero, TutorialGratis, PlanGratis} from './sinplata';
import {AgendaHolo, AntesDespues, CierreCTA, Embudo, Fabrica, GiroSello, GolpeNucleo, PasosOrbita, Radar, RedMensajes, Versus} from './futuro';

// Escenas héroe a medida. En el JSON: {"tipo": "heroe", "heroe": "reloj-24h", ...props}
export const heroes: Record<string, React.FC<any>> = {
  // ranking de IAs (heroes/ranking.tsx)
  'rank-gancho': RankGancho,
  'rank-puesto': RankPuesto,
  'rank-primero': RankPrimero,
  'split-ig': SplitIG,
  'cod-gancho': CodGancho,
  'cod-item': CodItem,
  cel: CelularHero,
  insta: InstaHero,
  cfg: ConfigHero,
  'cart-gancho': CartuchoGancho,
  'cart-item': CartuchoItem,
  'reloj-24h': RelojCuentaRegresiva,
  // estilo futurista (heroes/futuro.tsx)
  'golpe-nucleo': GolpeNucleo,
  'giro-sello': GiroSello,
  versus: Versus,
  'pasos-orbita': PasosOrbita,
  radar: Radar,
  fabrica: Fabrica,
  'red-mensajes': RedMensajes,
  'agenda-holo': AgendaHolo,
  embudo: Embudo,
  'antes-despues': AntesDespues,
  'cierre-cta': CierreCTA,
  // personaje robot (heroes/robot.tsx)
  'golpe-robot': GolpeRobot,
  'giro-robot': GiroRobot,
  agentes: Agentes,
  escaner: Escaner,
  cerebro: Cerebro,
  'cierre-kit': CierreKit,
  // contenido semanal (heroes/contenido.tsx)
  'hook-orbita': HookOrbita,
  'feed-desierto': FeedDesierto,
  tendencias: Tendencias,
  pava: Pava,
  piezas: Piezas,
  calendario: Calendario,
  meta: Meta,
  'feed-lleno': FeedLleno,
  // foto de la vidriera (heroes/vidriera.tsx)
  disparo: Disparo,
  'vidriera-triste': VidrieraTriste,
  'escaneo-vision': EscaneoVision,
  estallido: Estallido,
  'piezas-celular': PiezasCelular,
  palta: Palta,
  pedidos: Pedidos,
  // falta de clientes (heroes/agenda.tsx)
  'mata-agenda': MataAgenda,
  'resultado-agenda': ResultadoAgenda,
  'kit-abre': KitAbre,
  'tarjeta-modulo': TarjetaModulo,
  fusion: Fusion,
  // la Máquina del Kit (heroes/maquina.tsx), pieza de la serie
  'foto-entra': FotoEntra,
  palanca: Palanca,
  'mapa-compuertas': MapaCompuertas,
  compuerta: Compuerta,
  'maquina-final': MaquinaFinal,
  // meme pantalla dividida (heroes/caja.tsx)
  'caja-split': CajaSplit,
  // diálogo Marta ↔ Claudio (heroes/dialogo.tsx)
  avalancha: Avalancha,
  cartero: Cartero,
  detective: Detective,
  fotografo: Fotografo,
  montania: Montania,
  remate: Remate,
  // carrera novato vs pro (heroes/carrera.tsx)
  carrera: Carrera,
  compartir: Compartir,
  // equipo de robots (heroes/equipo.tsx)
  'cae-claudio': CaeClaudio,
  'arma-equipo': ArmaEquipo,
  'empleado-muestra': EmpleadoMuestra,
  'ticket-sueldos': TicketSueldos,
  carpeta: Carpeta,
  'caja-historia': CajaHistoria,
  'w-asesinato': WAsesinato,
  'w-velorio': WVelorio,
  'w-giro': WGiro,
  'w-medianoche': WMedianoche,
  'w-tsunami': WTsunami,
  'w-pegar': WPegar,
  'w-arma': WArma,
  'w-enviar': WEnviar,
  'w-arena': WArena,
  'w-dormir': WDormir,
  'w-kit': WKit,
  'w-comunidad': WComunidad,
  'pro-codigos': ProCodigos,
  'pro-gancho': ProGancho,
  'pro-tiempo': ProTiempo,
  'pro-promesa': ProPromesa,
  'pro-formula': ProFormula,
  'pro-muro': ProMuro,
  'pro-mesa': ProMesa,
  'pro-ring': ProRing,
  'pro-resultados': ProResultados,
  'pro-escritorio': ProEscritorio,
  'pro-pov': ProPOV,
  'pro-tres': ProTres,
  'pro-revela-persona': ProRevelaPersona,
  'pro-cierre-persona': ProCierrePersona,
  'pro-golpe': ProGolpe,
  'pro-caso': ProCaso,
  'pro-despertar': ProDespertar,
  'pro-revelacion': ProRevelacion,
  'pro-multiplica': ProMultiplica,
  'pro-filtro-hooks': ProFiltroHooks,
  'pro-cierre': ProCierre,
  'pro-hook': ProHook,
  'pro-capas': ProCapas,
  'pro-telefono': ProTelefono,
  'resenas-hook': ResenasHook,
  'patron-resena': PatronResena,
  'resenas-final': ResenasFinal,
  'hora-hook': HoraHook,
  'medida-dia': MedidaDia,
  'corte-cinta': CorteCinta,
  'hora-final': HoraFinal,
  'anio-hook': AnioHook,
  'comparacion-2019': Comparacion,
  'bici-final': BiciFinal,
  'abuela-hook': AbuelaHook,
  'audio-posteo': AudioPosteo,
  'cuaderno-pedidos': CuadernoPedidos,
  'recordatorio-sabado': RecordatorioSabado,
  'abuela-final': AbuelaFinal,
  'lunes-hook': LunesHook,
  'caos-lunes': CaosLunes,
  'clasifica-lunes': ClasificaLunes,
  'lunes-final': LunesFinal,
  'dueno-hook': DuenoHook,
  'hora-dueno': HoraDueno,
  'devuelve-llaves': DevuelveLlaves,
  'fugas-hook': FugasHook,
  'fuga-arreglo': FugaArreglo,
  'fugas-final': FugasFinal,
  'entrevista-hook': EntrevistaHook,
  'pregunta-entrevista': PreguntaEntrevista,
  'contratado': Contratado,
  'debate-hook': DebateHook,
  'turno-debate': TurnoDebate,
  'veredicto-debate': VeredictoDebate,
  'cliente-hook': ClienteHook,
  'piensa-cliente': PiensaCliente,
  'rebobina-cliente': RebobinaCliente,
  'helado-hook': HeladoHook,
  'bocha-idea': BochaIdea,
  'helado-final': HeladoFinal,
  'asado-hook': AsadoHook,
  'round-asado': RoundAsado,
  'cunado-pregunta': CunadoPregunta,
  'vacaciones-hook': VacacionesHook,
  'postal-dia': PostalDia,
  'vuelve-nico': VuelveNico,
  'vidriera-hook': VidrieraHook,
  'antes-vidriera': AntesVidriera,
  'agente-vidriera': AgenteVidriera,
  'gente-frena': GenteFrena,
  'adviento-hook': AdvientoHook,
  'puerta-mensaje': PuertaMensaje,
  'trineo-mensajes': TrineoMensajes,
  'circuito-60': Circuito60,
  'droste': Droste,
  'agente-video': AgenteVideo,
  'codigo-escena': CodigoEscena,
  'boton-aprobar': BotonAprobar,
  'sabado-lleno': SabadoLleno,
  'martes-vacio': MartesVacio,
  'plan-martes': PlanMartes,
  'martes-siguiente': MartesSiguiente,
  'mito-gigante': MitoGigante,
  'mito-laboratorio': MitoLaboratorio,
  'realidad-paso': RealidadPaso,
  'contador-local': ContadorLocal,
  'palanca-consultas': PalancaConsultas,
  'sigue-sumando': SigueSumando,
  'abanico-cartas': AbanicoCartas,
  'naipe-vuelta': NaipeVuelta,
  'ancho-espadas': AnchoEspadas,
  'concurso-hook': ConcursoHook,
  'tarea-reto': TareaReto,
  'resultado-honesto': ResultadoHonesto,
  'limite-golpe': LimiteGolpe,
  'truco-bateria': TrucoBateria,
  'bateria-llena': BateriaLlena,
  'interrogatorio': Interrogatorio,
  'confesion': Confesion,
  'pizarron': Pizarron,
  'remate-fiesta': RemateFiesta,
  'rayos-x': RayosX,
  'falla-zoom': FallaZoom,
  'receta-kit': RecetaKit,
  'mapa-burbujas': MapaBurbujas,
  'paso-campania': PasoCampania,
  'vuelven-respuestas': VuelvenRespuestas,
  'dueno-plaza': DuenoPlaza,
  'duda-robot': DudaRobot,
  'ninguno-sin-preguntar': NingunoSinPreguntar,
  'tablero-enchufes': TableroEnchufes,
  'todo-enchufado': TodoEnchufado,
  'asistente-hook': AsistenteHook,
  'turbo-tarea': TurboTarea,
  'freno-pregunta': FrenoPregunta,
  'amor-sin-plata': AmorSinPlata,
  'presenta-lavadero': PresentaLavadero,
  'tutorial-gratis': TutorialGratis,
  'plan-gratis': PlanGratis,
};
