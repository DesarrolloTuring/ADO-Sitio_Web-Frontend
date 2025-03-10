const API_BASE_URL = import.meta.env.VITE_API_URL;
import { fetchWithAuth } from "../../utils/fetchWhithAuth";

// Función para obtener productos por categoría
export const getJobs = async () => {
    try {
        const response = await fetchWithAuth(`${API_BASE_URL}/api/jobs`);
        if (!response.ok) throw new Error("Error en la petición");

        const data = await response.json();
        return data;
    }
    catch (error) {
        console.error('Error fetching jobs', error);
    }
};

export const getTablasExtraccion = async (idJob) => {
    try {
        const response = await fetchWithAuth(`${API_BASE_URL}/api/tablas-extraccion/${idJob}`);
        if (!response.ok) throw new Error("Error en la petición");
        
        const data = await response.json();
        return data;
    } catch (error) {
        console.error("Error fetching tablas-extraccion:", error);
    }
};

export const getDimensiones = async (idTabla) =>{
    try {
        const response = await fetchWithAuth(`${API_BASE_URL}/api/dimensiones-por-tabla/${idTabla}`)
        if (!response.ok) throw new Error("Error en la petición");
        const data = await response.json();
        return data;
    } catch (error) {
        console.error("Error fetching dimensiones:", error);
    }
}



