import { customFetch } from "../../utils/apiUtils";
import * as  DOMPurify  from 'dompurify';


/**
 * Construye una cadena de consulta a partir de un objeto de filtros,
 * omitiendo claves con valores nulos o vacíos.
 * @param {object} filtros - El objeto de filtros.
 * @returns {string} - La cadena de consulta URL.
 */
const construirQueryString = (filtros) => {
    const params = new URLSearchParams();
    for (const key in filtros) {
        if (filtros[key] !== null && filtros[key] !== undefined && filtros[key] !== '') {
            params.append(key, filtros[key]);
        }
    }
    return params.toString();
};

/**
 * Obtiene los logs (eventos o errores) desde la API.
 * @param {object} filtros - Objeto con los filtros a aplicar.
 * @returns {Promise} - La promesa de la llamada fetch.
 */
export const obtenerLogs = async (filtros = {}) => {
    const queryString = construirQueryString(filtros);
    return customFetch(
        `/api/logs?${queryString}`,
        { method: 'GET' },
        "obtener los logs"
    );
};

/**
 * Inicia la descarga de un archivo Excel con los logs filtrados.
 * @param {object} filtros - Objeto con los filtros a aplicar.
 */
export const exportarLogs = async (filtros = {}) => {
    const queryString = construirQueryString(filtros);
    const endpoint = `/api/logs/export?${queryString}`;

    try {
        // --- IMPLEMENTACIÓN CON CUSTOMFETCH ---
        // Se llama a customFetch pidiendo una respuesta de tipo 'blob'
        const blobResult = await customFetch(endpoint, { method: 'GET' }, "archivo de logs", 'blob');

        // customFetch devuelve un objeto con la propiedad 'error' si algo falla.
        if (blobResult.error) {
            throw new Error(blobResult.error);
        }
        
        const downloadUrl = window.URL.createObjectURL(blobResult);
        const a = document.createElement('a');
        a.href = DOMPurify.sanitize(downloadUrl);
        
        const fechaArchivo = new Date().toISOString().split('T')[0];
        a.download = `Logs_${filtros.tipo || 'eventos'}_${fechaArchivo}.xlsx`;
        
        document.body.appendChild(a);
        a.click();
        a.remove();
        window.URL.revokeObjectURL(downloadUrl);

    } catch (error) {
        if (import.meta.env.NODE_ENV === 'dev')  {
            console.error("Error al exportar logs:", error.message);
        }
        // Propaga el error para que el componente de React pueda mostrar un mensaje.
        throw error;
    }
};
