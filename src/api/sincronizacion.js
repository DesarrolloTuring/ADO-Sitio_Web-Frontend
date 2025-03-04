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



