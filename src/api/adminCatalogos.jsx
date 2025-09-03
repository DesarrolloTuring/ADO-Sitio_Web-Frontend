import { customFetch } from "../../utils/apiUtils";

/**
 * Obtiene los tipos de tablas disponibles que tienen catálogos asociados
 * @returns {Promise<Object>} Respuesta con los tipos de tabla
 */
export const obtenerTiposTabla = async () => {
    try {
        return await customFetch(
            '/api/catalogos-tipos',
            { method: 'GET' },
            "los tipos de tabla"
        );
    } catch (error) {
        console.error('Error en obtenerTiposTabla:', error);
        throw error;
    }
};

/**
 * Obtiene los catálogos disponibles para un tipo específico de tabla
 * @param {string|number} tipoTablaId - ID del tipo de tabla
 * @returns {Promise<Object>} Respuesta con los catálogos del tipo especificado
 */
export const obtenerCatalogosPorTipo = async (tipoTablaId) => {
    try {
        if (!tipoTablaId) {
            throw new Error('El tipoTablaId es requerido');
        }

        return await customFetch(
            `/api/catalogos-por-tipo/${tipoTablaId}`,
            { method: 'GET' },
            "los catálogos por tipo"
        );
    } catch (error) {
        console.error('Error en obtenerCatalogosPorTipo:', error);
        throw error;
    }
};

/**
 * Obtiene los datos de una tabla específica
 * @param {string} nombreTabla - Nombre de la tabla
 * @param {Object} options - Opciones de consulta (paginación, filtros, etc.)
 * @returns {Promise<Object>} Respuesta con los datos de la tabla
 */
export const obtenerDatosTabla = async (nombreTabla, options = {}) => {
    try {
        if (!nombreTabla) {
            throw new Error('El nombreTabla es requerido');
        }

        const params = new URLSearchParams();

        if (options.page) params.append('page', options.page);
        if (options.limit) params.append('limit', options.limit);
        if (options.searchTerm) params.append('searchTerm', options.searchTerm);
        if (options.searchColumn) params.append('searchColumn', options.searchColumn);
        if (options.orderBy) params.append('orderBy', options.orderBy);

        const queryString = params.toString();
        const url = queryString ? `/api/catalogos-datos/${nombreTabla}?${queryString}` : `/api/catalogos-datos/${nombreTabla}`;

        return await customFetch(
            url,
            { method: 'GET' },
            `los datos de la tabla ${nombreTabla}`
        );
    } catch (error) {
        console.error('Error en obtenerDatosTabla:', error);
        throw error;
    }
};

/**
 * Obtiene los metadatos de una tabla específica
 * @param {string} nombreTabla - Nombre de la tabla
 * @returns {Promise<Object>} Respuesta con los metadatos de la tabla
 */
export const obtenerMetadatosTabla = async (nombreTabla) => {
    try {
        if (!nombreTabla) {
            throw new Error('El nombreTabla es requerido');
        }

        return await customFetch(
            `/api/catalogos-metadatos/${nombreTabla}`,
            { method: 'GET' },
            `los metadatos de la tabla ${nombreTabla}`
        );
    } catch (error) {
        console.error('Error en obtenerMetadatosTabla:', error);
        throw error;
    }
};

/**
 * Obtiene las estadísticas de una tabla específica
 * @param {string} nombreTabla - Nombre de la tabla
 * @returns {Promise<Object>} Respuesta con las estadísticas de la tabla
 */
export const obtenerEstadisticasTabla = async (nombreTabla) => {
    try {
        if (!nombreTabla) {
            throw new Error('El nombreTabla es requerido');
        }

        return await customFetch(
            `/api/catalogos-estadisticas/${nombreTabla}`,
            { method: 'GET' },
            `las estadísticas de la tabla ${nombreTabla}`
        );
    } catch (error) {
        console.error('Error en obtenerEstadisticasTabla:', error);
        throw error;
    }
};

/**
 * Valida si una tabla existe y es accesible
 * @param {string} nombreTabla - Nombre de la tabla
 * @returns {Promise<Object>} Respuesta con la validación de la tabla
 */
export const validarTabla = async (nombreTabla) => {
    try {
        if (!nombreTabla) {
            throw new Error('El nombreTabla es requerido');
        }

        return await customFetch(
            `/api/catalogos-validar/${nombreTabla}`,
            { method: 'GET' },
            `la validación de la tabla ${nombreTabla}`
        );
    } catch (error) {
        console.error('Error en validarTabla:', error);
        throw error;
    }
};

/**
 * Crea un nuevo registro en una tabla específica
 * @param {string} nombreTabla - Nombre de la tabla
 * @param {Object} datos - Datos del nuevo registro
 * @returns {Promise<Object>} Respuesta con el resultado de la creación
 */
export const crearRegistro = async (nombreTabla, datos) => {
    try {
        if (!nombreTabla) {
            throw new Error('El nombreTabla es requerido');
        }

        if (!datos || Object.keys(datos).length === 0) {
            throw new Error('Los datos del registro son requeridos');
        }

        return await customFetch(
            `/api/catalogos-datos/${nombreTabla}`,
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(datos)
            },
            `la creación del registro en ${nombreTabla}`
        );
    } catch (error) {
        console.error('Error en crearRegistro:', error);
        throw error;
    }
};

/**
 * Actualiza un registro existente en una tabla específica
 * @param {string} nombreTabla - Nombre de la tabla
 * @param {string|number} id - ID del registro a actualizar
 * @param {Object} datos - Datos actualizados del registro
 * @returns {Promise<Object>} Respuesta con el resultado de la actualización
 */
export const actualizarRegistro = async (nombreTabla, id, datos) => {
    try {
        if (!nombreTabla) {
            throw new Error('El nombreTabla es requerido');
        }

        if (!id) {
            throw new Error('El ID del registro es requerido');
        }

        if (!datos || Object.keys(datos).length === 0) {
            throw new Error('Los datos del registro son requeridos');
        }

        return await customFetch(
            `/api/catalogos-datos/${nombreTabla}/${id}`,
            {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(datos)
            },
            `la actualización del registro en ${nombreTabla}`
        );
    } catch (error) {
        console.error('Error en actualizarRegistro:', error);
        throw error;
    }
};

/**
 * Elimina un registro de una tabla específica
 * @param {string} nombreTabla - Nombre de la tabla
 * @param {string|number} id - ID del registro a eliminar
 * @returns {Promise<Object>} Respuesta con el resultado de la eliminación
 */
export const eliminarRegistro = async (nombreTabla, id) => {
    try {
        if (!nombreTabla) {
            throw new Error('El nombreTabla es requerido');
        }

        if (!id) {
            throw new Error('El ID del registro es requerido');
        }

        return await customFetch(
            `/api/catalogos-datos/${nombreTabla}/${id}`,
            { method: 'DELETE' },
            `la eliminación del registro en ${nombreTabla}`
        );
    } catch (error) {
        console.error('Error en eliminarRegistro:', error);
        throw error;
    }
};

/**
 * Obtiene información de claves foráneas y sus valores válidos para una tabla
 * @param {string} nombreTabla - Nombre de la tabla
 * @returns {Promise<Object>} Respuesta con la información de claves foráneas
 */
export const obtenerClavesForaneas = async (nombreTabla) => {
    try {
        if (!nombreTabla) {
            throw new Error('El nombreTabla es requerido');
        }

        return await customFetch(
            `/api/catalogos-claves-foraneas/${nombreTabla}`,
            { method: 'GET' },
            `las claves foráneas de la tabla ${nombreTabla}`
        );
    } catch (error) {
        console.error('Error en obtenerClavesForaneas:', error);
        throw error;
    }
};