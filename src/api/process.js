const API_BASE_URL = import.meta.env.VITE_API_URL;

const handleFetchError = async (error, recurso, response = null) => {
    // Network or connection errors
    if (error.message && (
        error.message.includes("Failed to fetch") ||
        error.message.includes("NetworkError") ||
        error.message.includes("ERR_CONNECTION_REFUSED")
    )) {
        return {
            error: `Error al obtener ${recurso}. Verifique su conexión e inténtelo nuevamente.<br>Si el problema persiste, comuníquese con el administrador del servicio.`
        };
    }

    // If there's a server response, attempt to extract the error message
    if (response) {
        try {
            const errorData = await response.json();
            return {
                error: `${errorData.message}<br>Favor de ponerse en contacto con el administrador del servicio.` || `Error inesperado al obtener ${recurso}.`
            };
        } catch (parseError) {
            // If we can't parse the JSON, return the status text or a generic message
            return {
                error: response.statusText || `Error inesperado al obtener ${recurso}. (${response.status})`
            };
        }
    }

    // Fallback error message
    return {
        error: error.message || `Error inesperado al obtener ${recurso}.`
    };
};

export const getJobs = async () => {
    try {
        const response = await fetch(`${API_BASE_URL}/api/jobs`, {
            credentials: 'include',
        });

        if (!response.ok) {
            return handleFetchError(new Error(`HTTP error! status: ${response.status}`), "los procesos", response);
        }

        return await response.json();
    } catch (error) {
        return handleFetchError(error, "los procesos");
    }
};

export const getTablasExtraccion = async (idJob) => {
    try {
        const response = await fetch(`${API_BASE_URL}/api/tablas-extraccion/${idJob}`, {
            credentials: 'include',
        });

        if (!response.ok) {
            return handleFetchError(new Error(`HTTP error! status: ${response.status}`), "las tablas de extracción", response);
        }

        return await response.json();
    } catch (error) {
        return handleFetchError(error, "las tablas de extracción");
    }
};

export const getDimensiones = async (idTabla) => {
    try {
        const response = await fetch(`${API_BASE_URL}/api/dimensiones-por-tabla/${idTabla}`, {
            credentials: 'include',
        });

        if (!response.ok) {
            return handleFetchError(new Error(`HTTP error! status: ${response.status}`), "las dimensiones", response);
        }

        return await response.json();
    } catch (error) {
        return handleFetchError(error, "las dimensiones");
    }
};

export const getFiltrosDimensiones = async (nameDimension) => {
    try {
        const response = await fetch(`${API_BASE_URL}/api/filtros-por-dimension/${nameDimension}`, {
            credentials: 'include',
        });

        if (!response.ok) {
            return handleFetchError(new Error(`HTTP error! status: ${response.status}`), "los filtros de dimensiones", response);
        }

        return await response.json();
    } catch (error) {
        return handleFetchError(error, "los filtros de dimensiones");
    }
};

export const getAnios = async () => {
    try {
        const response = await fetch(`${API_BASE_URL}/api/anios`, {
            credentials: 'include',
        });

        if (!response.ok) {
            return handleFetchError(new Error(`HTTP error! status: ${response.status}`), "los años", response);
        }

        return await response.json();
    } catch (error) {
        return handleFetchError(error, "los años");
    }
};

export const getTipoExtraccionYCarga = async (idJob) => {
    try {
        const response = await fetch(`${API_BASE_URL}/api/tipo-extraccion-y-carga/${idJob}`, {
            credentials: 'include',
        });
        if (!response.ok) {
            return handleFetchError(new Error(`HTTP error! status: ${response.status}`), "los tipos de extracción y carga", response);
        }

        return await response.json();
    } catch (error) {
        return handleFetchError(error, "los tipos de extracción y carga");
    }
};

