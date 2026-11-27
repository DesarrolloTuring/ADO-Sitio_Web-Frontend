import * as http from "./catalogosFase2Http";

/**
 * API de los catálogos de la fase 2 (catalogosFase2Http.js). La pantalla no sabe cómo se llama al backend.
 *
 * Los errores (valor inválido, sin permiso…) llegan como excepciones con el mensaje para el usuario.
 */
const delegar = (nombre) => async (...args) => http[nombre](...args);

/** Grupos del usuario con sus modelos y las dimensiones. → { grupos: [{ id, nombre, modelos: [{ clave, nombre }] }], dimensiones: [texto] } */
export const obtenerContexto = delegar('obtenerContexto');

/** Valores de un catálogo (activos e inactivos), por orden. → [{ id, db, reporte, tablero, orden, activo }] */
export const listarValores = delegar('listarValores');

/** Agrega un valor (siempre activo). → valor */
export const crearValor = delegar('crearValor');

/** Edita los nombres y el orden de un valor. → valor */
export const actualizarValor = delegar('actualizarValor');

/** Baja lógica: el valor queda inactivo, no se borra. → valor */
export const dejarInactivo = delegar('dejarInactivo');

/** Reactiva un valor inactivo. → valor */
export const reactivarValor = delegar('reactivarValor');
