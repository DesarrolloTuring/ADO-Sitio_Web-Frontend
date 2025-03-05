const API_BASE_URL = import.meta.env.VITE_API_URL;

// adminVaribales.js - Funciones para consumir la API

// Función para obtener todas las variables
export const obtenerVariables = async () => { 
  try {
    const response = await fetch(`${API_BASE_URL}/api/variables`, {
      method: 'GET',
      headers: {
          'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw errorData;
    }

    return await response.json();
  } catch (error) {
    console.error('Error al obtener variables:', error);

    // Verificar si el error es de red (Failed to fetch)
    if (error instanceof TypeError && error.message === "Failed to fetch") {
      throw new Error("Error al obtener variables, inténtelo más tarde.");
    }

    throw error;
  }
};

  
  // Función para agregar una variable
  export const agregarVariable = async (variableData) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/variables`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(variableData),
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw errorData;
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error al agregar variable:', error);
      throw error;
    }
  };
  
  // Función para actualizar variables
  export const actualizarVariables = async (data) => {
    try {
      // Verificar que se estén enviando datos válidos
      if (!data || !data.variables || !Array.isArray(data.variables)) {
        throw new Error('Datos incompletos');
      }
      
      const response = await fetch(`${API_BASE_URL}/api/variables`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw errorData;
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error al actualizar variables:', error);
      throw error;
    }
  };
  
  // Función para eliminar una variable
  export const eliminarVariable = async (variableName) => {
    try {
      // La ruta DELETE no acepta parámetros en la URL, así que enviamos en el cuerpo
      const response = await fetch(`${API_BASE_URL}/api/variables`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ Variable: variableName }),
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw errorData;
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error al eliminar variable:', error);
      throw error;
    }
  };