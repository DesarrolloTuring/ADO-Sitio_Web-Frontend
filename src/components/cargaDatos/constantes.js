// Vocabulario del Módulo de Carga (contrato docs/contrato-api-modulo-carga.md): los valores que llegan de la API, con nombre, para no
// escribirlos a mano en cada pantalla; y los textos y estilos con que se muestran.

/** Estatus de un proceso y de cada ambiente. PENDIENTE_PROD es solo del proceso; PENDIENTE, solo de un ambiente. */
export const ESTADO = Object.freeze({ EN_PROCESO: 'EN_PROCESO', PENDIENTE: 'PENDIENTE', PENDIENTE_PROD: 'PENDIENTE_PROD', COMPLETADA: 'COMPLETADA', ERROR: 'ERROR' });

/** Tipo de proceso. */
export const TIPO = Object.freeze({ CARGA: 'CARGA', CORRECCION: 'CORRECCION' });

/** Ambientes por los que pasa una carga, en orden. */
export const AMBIENTE = Object.freeze({ QA: 'QA', PROD: 'PROD' });
export const LISTA_AMBIENTES = Object.freeze([AMBIENTE.QA, AMBIENTE.PROD]);

/** Solo de pantalla (no viene de la API): una carga EN_PROCESO que espera su turno se muestra como "En cola". */
export const VISTA_EN_COLA = 'EN_COLA';

export const ESTATUS = {
    [ESTADO.EN_PROCESO]: { texto: 'En proceso', clase: 'bg-blue-100 text-blue-800' },
    [ESTADO.PENDIENTE_PROD]: { texto: 'Pendiente de Producción', clase: 'bg-amber-100 text-amber-800' },
    [ESTADO.PENDIENTE]: { texto: 'Pendiente', clase: 'bg-gray-100 text-gray-600' },
    [ESTADO.COMPLETADA]: { texto: 'Completada', clase: 'bg-green-100 text-green-800' },
    [ESTADO.ERROR]: { texto: 'Error', clase: 'bg-red-100 text-red-800' },
    [VISTA_EN_COLA]: { texto: 'En cola', clase: 'bg-slate-100 text-slate-700' },
};

export const TIPOS_PROCESO = { [TIPO.CARGA]: 'Carga', [TIPO.CORRECCION]: 'Corrección' };

/** Etiqueta de un proceso: lo que aplica el Módulo de Edición se muestra como "Edición". */
export const etiquetaTipo = (p) => (p.origen === 'EDICION' ? 'Edición' : TIPOS_PROCESO[p.tipo]);
