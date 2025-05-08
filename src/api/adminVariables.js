const API_BASE_URL = import.meta.env.VITE_API_URL;

const handleFetchError = async (error, recurso, response = null) => {
  if (error.message && (
      error.message.includes("Failed to fetch") || 
      error.message.includes("NetworkError") || 
      error.message.includes("ERR_CONNECTION_REFUSED")
  )) {
      return { 
          error: `Error al obtener ${recurso}. Verifique su conexión e inténtelo nuevamente.<br>Si el problema persiste, comuníquese con el administrador del servicio.` 
      };
  }

  if (response) {
      try {
          const errorData = await response.json();
          return { 
              error: `${errorData.error}<br>Favor de ponerse en contacto con el administrador del servicio.` || errorData.message || `Error inesperado al obtener ${recurso}.`
          };
      } catch (parseError) {
          return { 
              error: `Error inesperado al obtener ${recurso}. (${response.status})`
          };
      }
  }
  return { 
      error: error.message || `Error inesperado al obtener ${recurso}.` 
  };
};


export const obtenerVariables = async () => { 
    try {
        const response = await fetch(`${API_BASE_URL}/api/variables`, {
            method: 'GET',
            headers: { 'Content-Type': 'application/json' },
        });

        if (!response.ok) {
            return handleFetchError(new Error(`HTTP error! status: ${response.status}`), "las variables", response);
        }

        return await response.json();
    } catch (error) {
        return handleFetchError(error, "las variables");
    }
};

export const agregarVariable = async (variableData) => {
    try {
        const response = await fetch(`${API_BASE_URL}/api/variables`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(variableData),
        });

        if (!response.ok) {
            return handleFetchError(new Error(`HTTP error! status: ${response.status}`), "la variable", response);
        }

        return await response.json();
    } catch (error) {
        return handleFetchError(error, "la variable");
    }
};

export const actualizarVariables = async (data) => {
    try {
        if (!data || !data.variables || !Array.isArray(data.variables)) {
            throw new Error('Datos incompletos');
        }

        const response = await fetch(`${API_BASE_URL}/api/variables`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });

        if (!response.ok) {
            return handleFetchError(new Error(`HTTP error! status: ${response.status}`), "las variables", response);
        }

        return await response.json();
    } catch (error) {
        return handleFetchError(error, "las variables");
    }
};

export const eliminarVariable = async (variableName) => {
    try {
        const response = await fetch(`${API_BASE_URL}/api/variables`, {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ Variable: variableName }),
        });

        if (!response.ok) {
            return handleFetchError(new Error(`HTTP error! status: ${response.status}`), "la variable", response);
        }

        return await response.json();
    } catch (error) {
        return handleFetchError(error, "la variable");
    }
};
