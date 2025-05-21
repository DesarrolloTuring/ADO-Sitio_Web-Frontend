import { customFetch } from "../../utils/apiUtils";

export const getJobs = async () => {
    return customFetch('/api/jobs', { method: 'GET' }, "los procesos");
};

export const getTablasExtraccion = async (idJob) => {
    return customFetch(`/api/tablas-extraccion/${idJob}`, { method: 'GET' }, "las tablas de extracción");
};

export const getDimensiones = async (idTabla) => {
    return customFetch(`/api/dimensiones-por-tabla/${idTabla}`, { method: 'GET' }, "las dimensiones");
};

export const getFiltrosDimensiones = async (nameDimension) => {
    return customFetch(`/api/filtros-por-dimension/${nameDimension}`, { method: 'GET' }, "los filtros de dimensiones");
};

export const getAnios = async () => {
    return customFetch('/api/anios', { method: 'GET' }, "los años");
};

export const getTipoExtraccionYCarga = async (idJob) => {
    return customFetch(`/api/tipo-extraccion-y-carga/${idJob}`, { method: 'GET' }, "los tipos de extracción y carga");
};