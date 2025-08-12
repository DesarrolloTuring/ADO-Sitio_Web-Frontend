import { customFetch } from "../utils/apiUtils";

export const obtenerLogs = async (filtros = {}) => {
    const params = new URLSearchParams();
    
    if (filtros.fechaInicio) params.append('fechaInicio', filtros.fechaInicio);
    if (filtros.fechaFin) params.append('fechaFin', filtros.fechaFin);
    if (filtros.usuario) params.append('usuario', filtros.usuario);
    if (filtros.accion) params.append('accion', filtros.accion);
    if (filtros.modulo) params.append('modulo', filtros.modulo);
    if (filtros.page) params.append('page', filtros.page);
    if (filtros.limit) params.append('limit', filtros.limit);

    return customFetch(
        `/api/logs?${params.toString()}`,
        { method: 'GET' },
        "obtener logs"
    );
};

export const exportarLogs = async (filtros = {}) => {
    // Implementar exportación
    return customFetch(
        '/api/logs/export',
        {
            method: 'POST',
            body: filtros
        },
        "exportar logs"
    );
};