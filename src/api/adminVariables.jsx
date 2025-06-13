import { customFetch } from "../../utils/apiUtils";

export const obtenerVariables = async () => {
    return customFetch('/api/variables', { method: 'GET' }, "las variables");
};

export const agregarVariable = async (variableData) => {
    return customFetch(
        '/api/variables',
        {
            method: 'POST',
            body: variableData,
        },
        "la variable"
    );
};

export const actualizarVariables = async (data) => {
    if (!data || !data.variables || !Array.isArray(data.variables)) {
        return { error: 'Datos incompletos para actualizar variables.' };
    }
    return customFetch(
        '/api/variables',
        {
            method: 'PUT',
            body: data,
        },
        "las variables"
    );
};

export const eliminarVariable = async (variableName) => {
    return customFetch(
        '/api/variables',
        {
            method: 'DELETE',
            body: { Variable: variableName }, 
        },
        "la variable"
    );
};