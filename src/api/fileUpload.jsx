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
 * Simula operaciones de Tableau (placeholder)
 */
export const executeTableauFlows = async () => {
    // Simulación temporal - aquí iría la integración real con Tableau
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    // Simular posible error
    if (Math.random() < 0.1) { // 10% de probabilidad de error
        throw new Error("Error de conexión con Tableau Server. Verifique las credenciales y la conectividad del servidor.");
    }
    
    return {
        success: true,
        message: "Flujos de Tableau ejecutados exitosamente."
    };
};

/**
 * Simula operaciones de extractos de Tableau (placeholder)
 */
export const executeTableauExtracts = async () => {
    // Simulación temporal - aquí iría la integración real con Tableau
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    // Simular posible error
    if (Math.random() < 0.1) { // 10% de probabilidad de error
        throw new Error("Error al generar extractos: Memoria insuficiente en el servidor.");
    }
    
    return {
        success: true,
        message: "Extractos de Tableau generados exitosamente."
    };
};