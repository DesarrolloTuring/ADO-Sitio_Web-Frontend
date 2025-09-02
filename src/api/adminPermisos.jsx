import { customFetch } from "../../utils/apiUtils";

// Obtener grupos con sus permisos
export const obtenerGruposPermisos = async () => {
    return customFetch(
        '/api/grupos-permisos',
        { method: 'GET' },
        "los grupos y permisos"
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

// Obtener permisos con grupos (para la tabla de permisos)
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

// Agregar un grupo
export const agregarGrupo = async ({ nombre, descripcion }) => {
    return customFetch(
        '/api/grupo',
        {
            method: 'POST',
            body: { nombre, descripcion }
        },
        "agregar el grupo"
    );
};

// Editar un grupo
export const editarGrupo = async ({ id, nombre, descripcion }) => {
    return customFetch(
        `/api/grupo/${id}`,
        {
            method: 'PUT',
            body: { nombre, descripcion }
        },
        "editar el grupo"
    );
};

// Eliminar un grupo
export const eliminarGrupo = async ({ id }) => {
    return customFetch(
        `/api/grupo/${id}`,
        {
            method: 'DELETE'
        },
        "eliminar el grupo"
    );
};