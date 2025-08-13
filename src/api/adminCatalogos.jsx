import { customFetch } from "../../utils/apiUtils";

export const obtenerCatalogos = async (filtros = {}) => {
    const params = new URLSearchParams();
    
    if (filtros.nombreTabla) params.append('nombreTabla', filtros.nombreTabla);
    if (filtros.tipoTabla) params.append('tipoTabla', filtros.tipoTabla);
    if (filtros.busqueda) params.append('busqueda', filtros.busqueda);
    if (filtros.estado) params.append('estado', filtros.estado);
    if (filtros.limit) params.append('limit', filtros.limit);
    if (filtros.offset) params.append('offset', filtros.offset);

    return customFetch(
        `/api/catalogos?${params.toString()}`,
        { method: 'GET' },
        "obtener catálogos"
    );
};

export const obtenerTiposCatalogo = async () => {
    return customFetch(
        '/api/catalogos/tipos',
        { method: 'GET' },
        "obtener tipos de catálogo"
    );
};

// ===== NUEVAS FUNCIONES PARA IDENTIFICACIÓN AUTOMÁTICA =====

/**
 * Obtener tablas por tipo usando identificación automática
 */
export const obtenerTablasPorTipo = async (tipoTabla) => {
    const params = new URLSearchParams();
    if (tipoTabla) params.append('tipoTabla', tipoTabla);
    
    return customFetch(
        `/api/catalogos/tablas/por-tipo?${params.toString()}`,
        { method: 'GET' },
        "obtener tablas por tipo"
    );
};

/**
 * Obtener solo catálogos de dimensiones (DI_)
 */
export const obtenerCatalogosDimensiones = async () => {
    return customFetch(
        '/api/catalogos/dimensiones',
        { method: 'GET' },
        "obtener catálogos de dimensiones"
    );
};

/**
 * Obtener solo catálogos de configuración (TT_)
 */
export const obtenerCatalogosConfiguracion = async () => {
    return customFetch(
        '/api/catalogos/configuracion',
        { method: 'GET' },
        "obtener catálogos de configuración"
    );
};

/**
 * Obtener metadatos de tabla (función existente actualizada)
 */
export const obtenerMetadatosTabla = async (nombreTabla) => {
    return customFetch(
        `/api/catalogos/metadatos/${nombreTabla}`,
        { method: 'GET' },
        "obtener metadatos de tabla"
    );
};

export const crearCatalogo = async (nombreTabla, datos) => {
    return customFetch(
        '/api/catalogos',
        {
            method: 'POST',
            body: { nombreTabla, datos }
        },
        "crear catálogo"
    );
};

export const actualizarCatalogo = async (id, nombreTabla, datos) => {
    return customFetch(
        `/api/catalogos/${id}`,
        {
            method: 'PUT',
            body: { nombreTabla, datos }
        },
        "actualizar catálogo"
    );
};

export const eliminarCatalogo = async (id, nombreTabla) => {
    return customFetch(
        `/api/catalogos/${id}?nombreTabla=${nombreTabla}`,
        { method: 'DELETE' },
        "eliminar catálogo"
    );
};

export const obtenerCatalogoPorId = async (id, nombreTabla) => {
    return customFetch(
        `/api/catalogos/${id}?nombreTabla=${nombreTabla}`,
        { method: 'GET' },
        "obtener catálogo por ID"
    );
};

export const reordenarCatalogos = async (nombreTabla, registros) => {
    return customFetch(
        '/api/catalogos/reordenar',
        {
            method: 'PUT',
            body: { nombreTabla, registros }
        },
        "reordenar catálogos"
    );
};