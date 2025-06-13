import { customFetch } from "../../utils/apiUtils";

export const obtenerTipoTablas = async () => {
    return customFetch('/api/tipo-tablas', { method: 'GET' }, "los tipos de tablas");
};

export const obtenerFiltros = async () => {
    return customFetch('/api/filtros-sincronizacion', { method: 'GET' }, "los filtros");
};

export const obtenerTablas = async (idTipoTabla) => {
    return customFetch(`/api/list-tablas/${idTipoTabla}`, { method: 'GET' }, "las tablas");
};