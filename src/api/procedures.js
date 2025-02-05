const API_BASE_URL = 'http://localhost:3000/api';
import { fetchWithAuth } from "../../utils/fetchWhithAuth";

// Función para obtener productos por categoría
export const obtenerProductosPorCategoria = async (categoriaID) => {
    try {
        const response = await fetchWithAuth(`${API_BASE_URL}/productos/${categoriaID}`, {
            method: 'GET',
        });

        if (!response.ok) {
            throw new Error('Error al obtener productos por categoría');
        }

        const data = await response.json();
        return data;
    } catch (error) {
        console.error(error);
        throw error;
    }
};

// Función para agregar un cliente
export const agregarCliente = async (cliente) => {
    try {
        const response = await fetchWithAuth(`${API_BASE_URL}/agregar`, {
            method: 'POST',
            body: JSON.stringify(cliente),
        });

        if (!response.ok) {
            const errorData = await response.json(); // Extrae el mensaje del backend
            throw new Error(errorData.message || 'Error al agregar cliente');
        }

        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Error en agregarCliente:', error.message);
        throw error;
    }
};

// Función para obtener todos los productos
export const obtenerTodosLosProductos = async () => {
    try {
        const response = await fetchWithAuth(`${API_BASE_URL}/productos`, {
            method: 'GET',
        });

        if (!response.ok) {
            throw new Error('Error al obtener todos los productos');
        }

        const data = await response.json();
        return data;
    } catch (error) {
        console.error(error);
        throw error;
    }
};
