const API_BASE_URL = 'http://localhost:3000/api';

// Función para obtener los datos de la tabla seleccionada
export const fetchRecords = async (table, filters) => {
    try {
        const queryParams = new URLSearchParams();
        queryParams.append('table', table);
        if (filters.id) queryParams.append('id', filters.id);
        if (filters.fecha) queryParams.append('fecha', filters.fecha);
        if (filters.page) queryParams.append('page', filters.page);
        if (filters.pageSize) queryParams.append('pageSize', filters.pageSize);
        if (filters.sortColumn) queryParams.append('sortColumn', filters.sortColumn);
        if (filters.sortOrder) queryParams.append('sortOrder', filters.sortOrder);

        const response = await fetch(`${API_BASE_URL}/historical-records?${queryParams.toString()}`);
        if (!response.ok) {
            throw new Error(`Error al obtener registros: ${response.statusText}`);
        }
        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Error al obtener registros:', error);
        throw error;
    }
};



// Función para editar un registro
export const editRecord = async (table, id, data) => {
    try {
        const response = await fetch(`${API_BASE_URL}/historical-records`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                table,
                id,
                data,
            }),
        });
        if (!response.ok) {
            throw new Error(`Error al actualizar registro: ${response.statusText}`);
        }
        const result = await response.json();
        return result;
    } catch (error) {
        console.error('Error al actualizar registro:', error);
        throw error;
    }
};
