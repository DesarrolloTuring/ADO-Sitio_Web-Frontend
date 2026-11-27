import * as http from "./edicionHttp";

/**
 * API del Módulo de Edición (bajas y correcciones puntuales de registros ya cargados). Cada cambio se aplica como corrección de la carga
 * a la que pertenece el registro: arranca en QA y se pasa a Producción desde el historial de Carga.
 *
 * Las pantallas importan estas funciones y no saben cómo se llama al backend (edicionHttp.js).
 */
const delegar = (nombre) => async (...args) => http[nombre](...args);

/** Tableros que el usuario puede editar, con pestañas, columnas y periodos con registros. → { limite, tableros } */
export const obtenerEdicion = delegar('obtenerEdicion');

/** Registros vigentes de una pestaña y periodo. → { total, registros: [{ id, valores, periodo, carga }] } */
export const consultarRegistros = delegar('consultarRegistros');

/** Revisa los cambios con las mismas reglas de la carga, sin aplicar nada. → { ok, resumen, errores, totalErrores, conteo } */
export const prevalidarEdicion = delegar('prevalidarEdicion');

/** Aplica cambios y bajas; arranca en QA. → { procesos } */
export const aplicarEdicion = delegar('aplicarEdicion');
