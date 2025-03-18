const API_BASE_URL = import.meta.env.VITE_API_URL;


export const obtenerFiltros = async () => {
    try {
        const response = await fetch(`${API_BASE_URL}/api/filtros-sincronizacion`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json'
            }
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || 'Error al obtener los filtros');
        }

        return await response.json();
    } catch (error) {
        console.error('Error al obtener filtros:', error.message);

        if (error.message.includes("Failed to fetch") ||
            error.message.includes("NetworkError") ||
            error.message.includes("ERR_CONNECTION_REFUSED")) {
            return { error: "Error al obtener los filtros. Verifique su conexión e inténtelo nuevamente.<br>Si el problema persiste, comuníquese con el administrador del servicio." };
        }

        return { error: "Error desconocido al obtener los filtros." };
    }
};




