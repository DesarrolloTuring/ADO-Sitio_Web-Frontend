// Vocabulario del Módulo de Carga (contrato docs/contrato-api-modulo-carga.md): los valores que llegan de la API, con nombre, para no
// escribirlos a mano en cada pantalla; y los textos y estilos con que se muestran.

/** Estatus de un proceso y de su ambiente (QA). PENDIENTE es solo de un ambiente que todavía no arranca. */
export const ESTADO = Object.freeze({ EN_PROCESO: 'EN_PROCESO', PENDIENTE: 'PENDIENTE', COMPLETADA: 'COMPLETADA', ERROR: 'ERROR' });

/** Tipo de proceso. */
export const TIPO = Object.freeze({ CARGA: 'CARGA', CORRECCION: 'CORRECCION' });

/** Ambiente en el que se procesa una carga. */
export const AMBIENTE = Object.freeze({ QA: 'QA' });

/** Solo de pantalla (no viene de la API): una carga EN_PROCESO que espera su turno se muestra como "En cola". */
export const VISTA_EN_COLA = 'EN_COLA';

export const ESTATUS = {
    [ESTADO.EN_PROCESO]: { texto: 'En proceso', clase: 'bg-blue-100 text-blue-800' },
    [ESTADO.PENDIENTE]: { texto: 'Pendiente', clase: 'bg-gray-100 text-gray-600' },
    [ESTADO.COMPLETADA]: { texto: 'Completada', clase: 'bg-green-100 text-green-800' },
    [ESTADO.ERROR]: { texto: 'Error', clase: 'bg-red-100 text-red-800' },
    [VISTA_EN_COLA]: { texto: 'En cola', clase: 'bg-slate-100 text-slate-700' },
};

export const TIPOS_PROCESO = { [TIPO.CARGA]: 'Carga', [TIPO.CORRECCION]: 'Corrección' };

/** Etiqueta de un proceso: lo que aplica el Módulo de Edición se muestra como "Edición". */
export const etiquetaTipo = (p) => (p.origen === 'EDICION' ? 'Edición' : TIPOS_PROCESO[p.tipo]);
