const API_BASE_URL = 'http://localhost:3000/api';

export const sincronizacionCompleta = async () => {
    try {
        const response = await fetch(`${API_BASE_URL}/sincronizar`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            }
        });
        
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || 'Error al sincronizar los datos');
        }
        
        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Error en la sincronización:', error);
        throw error;
    }
};

export const ultimaSincronizacion = async () => {
    try {
        const response = await fetch(`${API_BASE_URL}/ultima-sincronizacion`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json'
            }
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || 'Error al obtener la última sincronización');
        }
        
        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Error al obtener la última sincronización:', error);
        throw error;
    }
}
