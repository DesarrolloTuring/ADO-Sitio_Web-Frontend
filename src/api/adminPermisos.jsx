import { customFetch } from "../../utils/apiUtils";

// Obtener grupos con usuarios y permisos
export const obtenerGruposUsuariosPermisos = async () => {
    return customFetch(
        '/api/grupos-usuarios-permisos',
        { method: 'GET' },
        "los grupos, usuarios y permisos"
    );
};

// Obtener todos los permisos
export const obtenerPermisos = async () => {
    return customFetch(
        '/api/permisos',
        { method: 'GET' },
        "los permisos"
    );
};

// Obtener permisos con descripción y grupos (para la tabla de permisos)
export const obtenerPermisosConGrupos = async () => {
    return customFetch(
        '/api/permisos-con-grupos',
        { method: 'GET' },
        "los permisos con grupos"
    );
};

// Actualizar permisos de un grupo
export const actualizarPermisosGrupo = async ({ grupo_id, permisos }) => {
    return customFetch(
        '/api/grupo-permisos',
        {
            method: 'PUT',
            body: { grupo_id, permisos }
        },
        "los permisos del grupo"
    );
};