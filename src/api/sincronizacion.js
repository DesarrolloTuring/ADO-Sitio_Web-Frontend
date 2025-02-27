const API_BASE_URL = 'http://localhost:3000/api';


export const obtenerFiltros = async () => {
    try {
        const response = await fetch(`${API_BASE_URL}/filtros-sincronizacion`, {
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
        console.error('Error al obtener los filtros:', error);
        throw error;
    }
}

const API_URL = "http://localhost:3000";

export const getProgreso = (jobId, onProgress, onSuccess, onError) => {
    const eventSource = new EventSource(`${API_URL}/api/progreso-sincronizacion/${jobId}`);

    eventSource.onmessage = (event) => {
        const data = JSON.parse(event.data);

        if (data.error) {
            eventSource.close();
            onError({ message: data.error });
        } else if (data.status === 'cancelled') {
            eventSource.close();
            onError({ message: 'Sincronización cancelada' });
        } else if (data.progress !== undefined) {
            onProgress(data.progress);
        }

        if (data.progress === 100) {
            eventSource.close();
            onSuccess(data);
        }
    };

    eventSource.onerror = (error) => {
        console.error('Error en la conexión:', error);
        eventSource.close();
    };

    return eventSource;
};



