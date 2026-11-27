const API_BASE_URL = `${import.meta.env.VITE_API_URL}/sitiowebBack`;

export const redirectToLogin = () => {
    window.location.href = '/sitioweb/login';
};

/**
 * Manejador de errores centralizado para las llamadas fetch.
 * @param {Error} error - El objeto de error (puede ser de red o un error HTTP creado).
 * @param {string} recurso - Nombre descriptivo del recurso que se intentaba obtener.
 * @param {Response|null} response - El objeto Response de fetch, si está disponible.
 * @returns {Promise<object>} Un objeto con la propiedad 'error' y el mensaje.
 */
export const handleError = async (error, recurso, response = null) => {
    if (response && response.status === 401) {
        redirectToLogin();
        console.log("redirigiendo al login, sin autorización");
        // Este es el mensaje de error 401 que usaremos consistentemente
        return { error: 'Sesión expirada.' };
    }

    

    if (error.message && (
        error.message.includes("Failed to fetch") ||
        error.message.includes("NetworkError") ||
        error.message.includes("ERR_CONNECTION_REFUSED")
    )) {
        return {
            error: `Error al obtener ${recurso}. Verifique su conexión e inténtelo nuevamente.<br>Si el problema persiste, comuníquese con el administrador del servicio.`
        };
    }

    if (response) {
        try {
            const contentType = response.headers.get('content-type');
            
            // Si es JSON, intentar parsear como JSON
            if (contentType && contentType.includes('application/json')) {
                const errorData = await response.json();
                // Usamos errorData.error si existe, sino errorData.message, sino un fallback.
                // Esta lógica de || es para asegurar que se tome el primer mensaje disponible.
                const backendMessage = errorData.exist || errorData.error || errorData.message || `Error inesperado del servidor al obtener ${recurso}.`;

                if (response.status === 400) {
                    if (errorData.exist) {
                         return { exist: backendMessage};
                    }
                    return { error: backendMessage};
                }

                return {
                    error: `${backendMessage}<br>Favor de ponerse en contacto con el administrador del servicio.`
                };
            } else {
                // Si no es JSON (ej. HTML, text, blob), obtener como texto para mejor mensaje de error
                return {
                    error: `Error al obtener ${recurso}. (${response.status} ${response.statusText || 'Error del servidor'})`
                };
            }
        } catch {
            return {
                error: `Error inesperado al obtener ${recurso}. (${response.status} ${response.statusText || 'No se pudo parsear la respuesta'})`
            };
        }
    }

    // Fallback para otros errores (ej. error lanzado manualmente antes de fetch, o si 'error.message' es el único detalle)
    return {
        error: error.message || `Error inesperado al obtener ${recurso}.`
    };
};

/**
 * Wrapper centralizado para la función fetch.
 * @param {string} endpoint - El endpoint de la API (ej. '/api/jobs').
 * @param {object} options - Opciones para fetch (method, headers, body, etc.).
 * @param {string} recurso - Nombre descriptivo del recurso para mensajes de error.
 * @param {string} responseType - Tipo de respuesta esperada ('json' por defecto, 'blob', 'text', etc.).
 * @returns {Promise<any>} Los datos de la respuesta o un objeto de error.
 */
export const customFetch = async (endpoint, options = {}, recurso = "los datos", responseType = "json") => {
    const defaultHeaders = {
        // 'Content-Type' se añade condicionalmente si hay body y no está ya en options.headers
    };

    const config = {
        credentials: 'include', // Por defecto para todas tus llamadas
        ...options,
        headers: {
            ...defaultHeaders,
            ...options.headers,
        },
    };

    // Con FormData (subida de archivos) el navegador pone el Content-Type con el boundary: no se toca.
    const esFormData = typeof FormData !== 'undefined' && config.body instanceof FormData;

    // Añadir Content-Type: application/json si hay un body y no se especificó otro Content-Type
    if (config.body && !esFormData && (!config.headers || !config.headers['Content-Type'])) {
        config.headers = {
            ...config.headers,
            'Content-Type': 'application/json',
        };
    }
    
    // Si el body es un objeto, lo convertimos a JSON string
    if (config.body && typeof config.body === 'object' && config.headers['Content-Type'] === 'application/json') {
        config.body = JSON.stringify(config.body);
    }

    try {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, config);

        if (!response.ok) {
            // Si la respuesta no es ok, handleError se encargará de la lógica, incluida la redirección 401
            return handleError(new Error(`HTTP error! status: ${response.status}`), recurso, response);
        }

        // Para respuestas 204 No Content u otras sin cuerpo JSON
        if (response.status === 204 || response.headers.get("content-length") === "0") {
            return Promise.resolve(null); // O un objeto que indique éxito sin datos, ej: { success: true }
        }
        
        // Manejar diferentes tipos de respuesta
        switch (responseType) {
            case 'blob':
                return await response.blob();
            case 'text':
                return await response.text();
            case 'json':
            default:
                return await response.json();
        }
    } catch (error) {
        // Esto captura errores de red (Failed to fetch) o errores en la lógica anterior
        return handleError(error, recurso);
    }
};