import { customFetch } from "../../utils/apiUtils";

/**
 * Valida archivos Excel antes de la carga
 */
export const validateFiles = async (files) => {
    const formData = new FormData();
    
    // Agregar archivos al FormData
    if (Array.isArray(files)) {
        files.forEach((file) => {
            formData.append('files', file);
        });
    } else {
        formData.append('files', files);
    }

    return customFetch('/api/upload-historical-validate', {
        method: 'POST',
        body: formData
    }, "la validación de archivos");
};

/**
 * Carga archivos Excel validados a BigQuery
 */
export const uploadFiles = async (files) => {
    const formData = new FormData();
    
    // Agregar archivos al FormData
    if (Array.isArray(files)) {
        files.forEach((file) => {
            formData.append('files', file);
        });
    } else {
        formData.append('files', files);
    }

    return customFetch('/api/upload-historical-upload', {
        method: 'POST',
        body: formData
    }, "la carga de archivos");
};

/**
 * Obtiene información de las tablas disponibles en BigQuery
 */
export const getTablesInfo = async () => {
    return customFetch('/api/upload-historical-tables-info', {
        method: 'GET'
    }, "la información de las tablas");
};

/**
 * Ejecuta flujos de Tableau
 */
export const executeTableauFlows = async () => {
    return customFetch('/api/tableau-flows', {
        method: 'POST'
    }, "la ejecución de flujos de Tableau");
};

/**
 * Ejecuta extractos de Tableau
 */
export const executeTableauExtracts = async () => {
    return customFetch('/api/tableau-extracts', {
        method: 'POST'
    }, "la ejecución de extractos de Tableau");
};

/**
 * Ejecuta proceso combinado de Tableau (extractos + flujos)
 */
export const executeTableauCombined = async () => {
    return customFetch('/api/tableau-combined', {
        method: 'POST'
    }, "la ejecución del proceso combinado de Tableau");
};

/**
 * Inicia proceso combinado de Tableau de forma asíncrona
 */
export const startTableauCombinedAsync = async () => {
    return customFetch('/api/tableau-combined-async', {
        method: 'POST'
    }, "el inicio del proceso asíncrono de Tableau");
};

/**
 * Consulta el estado de un trabajo de Tableau
 */
export const getTableauJobStatus = async (jobId) => {
    return customFetch(`/api/tableau-job/${jobId}/status`, {
        method: 'GET'
    }, "la consulta del estado del trabajo de Tableau");
};

/**
 * Obtiene el estado de la conexión con Tableau Server
 */
export const getTableauConnectionStatus = async () => {
    return customFetch('/api/tableau-status', {
        method: 'GET'
    }, "la verificación del estado de Tableau");
};