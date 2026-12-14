import * as http from "./cargaHttp";

/**
 * API del Módulo de Carga de datos. Contrato: docs/contrato-api-modulo-carga.md.
 *
 * Las pantallas importan estas funciones y no saben cómo se llama al backend (cargaHttp.js). Si algún día cambia el cliente,
 * se cambia solo aquí.
 */
const delegar = (nombre) => async (...args) => http[nombre](...args);

/** Tarjetas que el usuario puede ver (una por tablero). → Layout[] */
export const obtenerLayouts = delegar('obtenerLayouts');

/** Plantilla vacía del layout. → Blob */
export const descargarPlantilla = delegar('descargarPlantilla');

/** Prevalidación sin guardar nada. Si el periodo ya tiene registros, compara las llaves: rechaza si alguna se repite. → Prevalidacion */
export const prevalidarArchivo = delegar('prevalidarArchivo');

/** Crea la carga; arranca en QA. → Proceso */
export const enviarCarga = delegar('enviarCarga');

/** Historial con filtros y paginación. → { total, pagina, tamano, procesos } */
export const obtenerHistorial = delegar('obtenerHistorial');

/** Seguimiento de un proceso. → { proceso, etapas } */
export const obtenerProceso = delegar('obtenerProceso');

/** Pasa a Producción una carga que ya está en QA. → Proceso */
export const pasarAProduccion = delegar('pasarAProduccion');

/** Retoma una carga que terminó con error (modo "reanudar" del orquestador, solo con el ID de lote). → Proceso */
export const reintentarProceso = delegar('reintentarProceso');

/** Datos ya cargados de un proceso, con columna ID. → Blob */
export const descargarProceso = delegar('descargarProceso');

/** El archivo validado en QA, tal como se subió (sin columna ID), para subirlo en el portal de Producción. → Blob */
export const descargarArchivoProduccion = delegar('descargarArchivoProduccion');

/** Prevalidación del archivo corregido (con columna ID). → Prevalidacion */
export const prevalidarCorreccion = delegar('prevalidarCorreccion');

/** Crea la corrección; arranca en QA. → Proceso */
export const enviarCorreccion = delegar('enviarCorreccion');
