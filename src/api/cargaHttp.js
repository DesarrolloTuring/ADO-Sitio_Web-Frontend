// Cliente HTTP del Módulo de Carga de datos: las llamadas reales al backend. Contrato: docs/contrato-api-modulo-carga.md.
// Lo usa src/api/carga.jsx; las pantallas no lo importan directamente.
import { customFetch } from "../../utils/apiUtils";

/** customFetch devuelve { error } en lugar de lanzar: aquí se convierte en excepción para manejarla en las pantallas. */
const ok = (r) => {
    if (r && !(r instanceof Blob) && typeof r === 'object' && (r.error || r.exist)) throw new Error(r.error || r.exist);
    return r;
};

const formulario = (archivo, extra = {}) => {
    const datos = new FormData();
    datos.append('archivo', archivo);
    Object.entries(extra).forEach(([k, v]) => datos.append(k, typeof v === 'string' ? v : JSON.stringify(v)));
    return datos;
};

const qs = (obj = {}) => {
    const p = new URLSearchParams();
    Object.entries(obj).forEach(([k, v]) => { if (v !== null && v !== undefined && v !== '') p.append(k, v); });
    const s = p.toString();
    return s ? `?${s}` : '';
};

const ruta = (...partes) => `/api/carga/${partes.map(encodeURIComponent).join('/')}`;

export const obtenerLayouts = async () => ok(await customFetch(ruta('layouts'), { method: 'GET' }, 'las cargas disponibles')).layouts;

export const descargarPlantilla = async (clave) => ok(await customFetch(ruta('layouts', clave, 'plantilla'), { method: 'GET' }, 'la plantilla', 'blob'));

export const prevalidarArchivo = async (clave, archivo, pestanas, opciones = {}) => ok(await customFetch(ruta('layouts', clave, 'prevalidar'), { method: 'POST', body: formulario(archivo, { pestanas, ...opciones }) }, 'la prevalidación'));

export const enviarCarga = async (clave, archivo, pestanas, opciones = {}) => ok(await customFetch(ruta('layouts', clave, 'cargas'), { method: 'POST', body: formulario(archivo, { pestanas, ...opciones }) }, 'la carga')).proceso;

export const obtenerHistorial = async (filtros) => ok(await customFetch(`${ruta('procesos')}${qs(filtros)}`, { method: 'GET' }, 'el historial de cargas'));

export const obtenerProceso = async (id) => ok(await customFetch(ruta('procesos', id), { method: 'GET' }, 'el seguimiento'));

export const pasarAProduccion = async (id) => ok(await customFetch(ruta('procesos', id, 'produccion'), { method: 'POST', body: {} }, 'el paso a Producción')).proceso;

export const reintentarProceso = async (id) => ok(await customFetch(ruta('procesos', id, 'reintentar'), { method: 'POST', body: {} }, 'el reintento')).proceso;

export const descargarProceso = async (id) => ok(await customFetch(ruta('procesos', id, 'descarga'), { method: 'GET' }, 'la descarga', 'blob'));

export const descargarArchivoProduccion = async (id) => ok(await customFetch(ruta('procesos', id, 'archivo-produccion'), { method: 'GET' }, 'la descarga del archivo para producción', 'blob'));

export const prevalidarCorreccion = async (id, archivo) => ok(await customFetch(ruta('procesos', id, 'correcciones', 'prevalidar'), { method: 'POST', body: formulario(archivo) }, 'la prevalidación'));

export const enviarCorreccion = async (id, archivo) => ok(await customFetch(ruta('procesos', id, 'correcciones'), { method: 'POST', body: formulario(archivo) }, 'la corrección')).proceso;
