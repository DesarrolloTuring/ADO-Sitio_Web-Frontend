// Cliente HTTP de los catálogos de la fase 2: las llamadas reales al backend (/api/catalogos-fase2).
// Lo usa src/api/catalogosFase2.jsx; las pantallas no lo importan directamente.
import { customFetch } from "../../utils/apiUtils";

/** customFetch devuelve { error } en lugar de lanzar: aquí se convierte en excepción para manejarla en la pantalla. */
const ok = (r) => {
    if (r && typeof r === 'object' && (r.error || r.exist)) throw new Error(r.error || r.exist);
    return r;
};

const RUTA = '/api/catalogos-fase2';
const catalogo = (modelo, dimension) => `modelo=${encodeURIComponent(modelo)}&dimension=${encodeURIComponent(dimension)}`;
const enviar = (metodo, ruta, cuerpo, recurso) => customFetch(`${RUTA}${ruta}`, { method: metodo, body: cuerpo }, recurso);

export const obtenerContexto = async () => ok(await customFetch(`${RUTA}/contexto`, { method: 'GET' }, 'los catálogos disponibles'));

export const listarValores = async (modelo, dimension) => ok(await customFetch(`${RUTA}/valores?${catalogo(modelo, dimension)}`, { method: 'GET' }, 'el catálogo')).valores;

export const crearValor = async (modelo, dimension, datos) => ok(await enviar('POST', '/valores', { modelo, dimension, ...campos(datos) }, 'el alta del valor')).valor;

export const actualizarValor = async (modelo, dimension, id, datos) => ok(await enviar('PUT', `/valores/${id}`, { modelo, dimension, ...campos(datos) }, 'la edición del valor')).valor;

export const dejarInactivo = async (modelo, dimension, id) => ok(await enviar('POST', `/valores/${id}/inactivar`, { modelo, dimension }, 'la baja del valor')).valor;

export const reactivarValor = async (modelo, dimension, id) => ok(await enviar('POST', `/valores/${id}/reactivar`, { modelo, dimension }, 'la reactivación del valor')).valor;

/** Solo lo que viaja: los tres nombres y el orden (el formulario también trae id y estatus). */
function campos({ db, reporte, tablero, orden }) {
    return { db, reporte, tablero, orden };
}
