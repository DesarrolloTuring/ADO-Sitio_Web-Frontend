/**
 * API para identificación automática de catálogos
 */

/* eslint-disable no-undef */
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001';
/* eslint-enable no-undef */

class CatalogosIdentificadorAPI {
    constructor() {
        this.baseURL = `${API_BASE_URL}/sitiowebBack/api`;
    }

    /**
     * Obtener token de autenticación
     */
    getAuthHeaders() {
        const token = localStorage.getItem('token');
        return {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        };
    }

    /**
     * Identificar todos los catálogos automáticamente
     */
    async identificarCatalogosAutomaticamente() {
        try {
            const response = await fetch(`${this.baseURL}/catalogos/identificar/automatico`, {
                method: 'GET',
                headers: this.getAuthHeaders()
            });

            if (!response.ok) {
                throw new Error(`Error HTTP: ${response.status}`);
            }

            return await response.json();
        } catch (error) {
            console.error('Error identificando catálogos:', error);
            throw error;
        }
    }

    /**
     * Verificar si una tabla específica es catálogo
     */
    async verificarEsCatalogo(nombreTabla) {
        try {
            const response = await fetch(`${this.baseURL}/catalogos/verificar/${nombreTabla}`, {
                method: 'GET',
                headers: this.getAuthHeaders()
            });

            if (!response.ok) {
                throw new Error(`Error HTTP: ${response.status}`);
            }

            return await response.json();
        } catch (error) {
            console.error('Error verificando tabla:', error);
            throw error;
        }
    }

    /**
     * Obtener estructura detallada de un catálogo
     */
    async obtenerEstructuraCatalogo(nombreTabla) {
        try {
            const response = await fetch(`${this.baseURL}/catalogos/estructura/${nombreTabla}`, {
                method: 'GET',
                headers: this.getAuthHeaders()
            });

            if (!response.ok) {
                throw new Error(`Error HTTP: ${response.status}`);
            }

            return await response.json();
        } catch (error) {
            console.error('Error obteniendo estructura:', error);
            throw error;
        }
    }

    /**
     * Obtener todos los catálogos tradicionales (método existente)
     */
    async obtenerCatalogos(filtros = {}) {
        try {
            const queryParams = new URLSearchParams(filtros).toString();
            const url = queryParams ? `${this.baseURL}/catalogos?${queryParams}` : `${this.baseURL}/catalogos`;
            
            const response = await fetch(url, {
                method: 'GET',
                headers: this.getAuthHeaders()
            });

            if (!response.ok) {
                throw new Error(`Error HTTP: ${response.status}`);
            }

            return await response.json();
        } catch (error) {
            console.error('Error obteniendo catálogos:', error);
            throw error;
        }
    }

    /**
     * Comparar catálogos identificados vs registrados
     */
    async compararCatalogos() {
        try {
            const [catalogosIdentificados, catalogosRegistrados] = await Promise.all([
                this.identificarCatalogosAutomaticamente(),
                this.obtenerCatalogos()
            ]);

            // Crear lista unificada de nombres de catálogos identificados
            const nombresIdentificados = [
                ...catalogosIdentificados.data.dimensiones.map(c => c.tableName),
                ...catalogosIdentificados.data.trabajoConfiguracion.map(c => c.tableName)
            ];

            // Obtener nombres de catálogos registrados
            const nombresRegistrados = catalogosRegistrados.data?.map(c => c.tabla) || [];

            // Encontrar diferencias
            const noRegistrados = nombresIdentificados.filter(nombre => 
                !nombresRegistrados.includes(nombre)
            );

            const registradosNoIdentificados = nombresRegistrados.filter(nombre => 
                !nombresIdentificados.includes(nombre)
            );

            return {
                catalogosIdentificados: catalogosIdentificados.data,
                catalogosRegistrados: catalogosRegistrados.data || [],
                analisis: {
                    totalIdentificados: nombresIdentificados.length,
                    totalRegistrados: nombresRegistrados.length,
                    coincidencias: nombresIdentificados.filter(nombre => 
                        nombresRegistrados.includes(nombre)
                    ).length,
                    noRegistrados,
                    registradosNoIdentificados
                }
            };
        } catch (error) {
            console.error('Error comparando catálogos:', error);
            throw error;
        }
    }
}

export default new CatalogosIdentificadorAPI();
