// Cliente HTTP del Módulo de Edición: las llamadas reales al backend (/api/edicion).
// Lo usa src/api/edicion.jsx; las pantallas no lo importan directamente.
import { customFetch } from "../../utils/apiUtils";

/** customFetch devuelve { error } en lugar de lanzar: aquí se convierte en excepción para manejarla en la pantalla. */
const ok = (r) => {
    if (r && typeof r === 'object' && (r.error || r.exist)) throw new Error(r.error || r.exist);
    return r;
};

const RUTA = '/api/edicion/tableros';

/** Tableros que el usuario puede editar, con pestañas, columnas y periodos con registros. → { limite, tableros } */
export const obtenerEdicion = async () => ok(await customFetch(RUTA, { method: 'GET' }, 'los tableros editables'));

/** Registros vigentes de una pestaña y periodo. opciones: { filtros, texto }. → { total, registros } */
export const consultarRegistros = async (clave, hoja, periodo, { filtros = {}, texto = '' } = {}) => ok(await customFetch(
    `${RUTA}/${encodeURIComponent(clave)}/registros`, { method: 'POST', body: { hoja, periodo, filtros, texto } }, 'los registros',
));

/** Revisa los cambios con las reglas de la carga, sin aplicar nada. → { ok, resumen, errores, totalErrores, conteo } */
export const prevalidarEdicion = async (clave, operaciones) => ok(await customFetch(
    `${RUTA}/${encodeURIComponent(clave)}/prevalidar`, { method: 'POST', body: operaciones }, 'la revisión de los cambios',
));

/** Aplica cambios y bajas como corrección de la carga; arranca en QA. → { procesos } */
export const aplicarEdicion = async (clave, operaciones) => ok(await customFetch(
    `${RUTA}/${encodeURIComponent(clave)}/aplicar`, { method: 'POST', body: operaciones }, 'la aplicación de los cambios',
));
