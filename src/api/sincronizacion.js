const API_BASE_URL = import.meta.env.VITE_API_URL;


export const obtenerTipoTablas = async () => {
    try {
        const response = await fetch(`${API_BASE_URL}/api/tipo-tablas`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json'
            }
        });

        if (!response.ok) {
            // Intentar obtener el mensaje de error del backend
            let errorMessage = "Error al obtener los tipos de tablas.";
            try {
                const errorData = await response.json();
                 console.log("Error data:", errorData); // Log para depuración
                errorMessage = `${errorData.error} <br>Favor de ponerse en contacto con el administrador del servicio.` || errorMessage; 
            } catch (jsonError) {
                console.error("No se pudo parsear el error del backend:", jsonError);
            }

            throw new Error(errorMessage);
        }

        return await response.json();
    } catch (error) {
        console.error('Error al obtener tipos de tablas:', error.message);

        if (error.message.includes("Failed to fetch") ||
            error.message.includes("NetworkError") ||
            error.message.includes("ERR_CONNECTION_REFUSED")) {
            return { error: "Error al obtener los tipos de tablas. Verifique su conexión e inténtelo nuevamente.<br>Si el problema persiste, comuníquese con el administrador del servicio." };
        }

        return { error: error.message || "Error desconocido al obtener los tipos de tablas." };
    }
}

export const obtenerFiltros = async () => {
    try {
        const response = await fetch(`${API_BASE_URL}/api/filtros-sincronizacion`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json'
            }
        });

        if (!response.ok) {
            // Intentar obtener el mensaje de error del backend
            let errorMessage = "Error al obtener los filtros.";
            try {
                const errorData = await response.json();
                errorMessage = `${errorData.error} <br>Favor de ponerse en contacto con el administrador del servicio.` || errorMessage; // Usar el mensaje del backend si existe
            } catch (jsonError) {
                console.error("No se pudo parsear el error del backend:", jsonError);
            }

            throw new Error(errorMessage);
        }

        return await response.json();
    } catch (error) {
        console.error('Error al obtener filtros:', error.message);

        if (error.message.includes("Failed to fetch") ||
            error.message.includes("NetworkError") ||
            error.message.includes("ERR_CONNECTION_REFUSED")) {
            return { error: "Error al obtener los filtros. Verifique su conexión e inténtelo nuevamente.<br>Si el problema persiste, comuníquese con el administrador del servicio." };
        }

        return { error: error.message || "Error desconocido al obtener los filtros." };
    }
};

export const obtenerTablas = async (idTipoTabla) => {
    try {
        const response = await fetch(`${API_BASE_URL}/api/list-tablas/${idTipoTabla}`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json'
            }
        });

        if (!response.ok) {
            // Intentar obtener el mensaje de error del backend
            let errorMessage = "Error al obtener las tablas.";
            try {
                const errorData = await response.json();
                console.log("Error data:", errorData); // Log para depuración
                errorMessage = `${errorData.error} <br>Favor de ponerse en contacto con el administrador del servicio.` || errorMessage;
            } catch (jsonError) {
                console.error("No se pudo parsear el error del backend:", jsonError);
            }

            throw new Error(errorMessage);
        }

        return await response.json();
    } catch (error) {
        console.error('Error al obtener tablas:', error.message);

        if (error.message.includes("Failed to fetch") ||
            error.message.includes("NetworkError") ||
            error.message.includes("ERR_CONNECTION_REFUSED")) {
            return { error: "Error al obtener las tablas. Verifique su conexión e inténtelo nuevamente.<br>Si el problema persiste, comuníquese con el administrador del servicio." };
        }

        return { error: error.message || "Error desconocido al obtener las tablas." };
    }
};






