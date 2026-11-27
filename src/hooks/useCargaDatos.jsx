import { useCallback, useEffect, useRef, useState } from "react";
import { ESTADO } from "../components/cargaDatos/constantes";
import * as api from "../api/carga";
import { textoError } from "../components/cargaDatos/formato";

/** Cada cuánto se consulta el seguimiento mientras algún ambiente está en proceso (igual que el resto de la app). */
const POLL_MS = 5000;

/** Reloj para tiempos transcurridos; solo late cuando hace falta. */
export const useAhora = (activo, cadaMs = 1000) => {
    const [ahora, setAhora] = useState(Date.now());
    useEffect(() => {
        if (!activo) return undefined;
        const t = setInterval(() => setAhora(Date.now()), cadaMs);
        return () => clearInterval(t);
    }, [activo, cadaMs]);
    return ahora;
};

/**
 * Consulta genérica: datos, cargando, error y recargar. Se vuelve a consultar cuando cambia `clave`
 * (por ejemplo, los filtros). Si llegan dos respuestas fuera de orden, solo cuenta la más reciente.
 */
const useConsulta = (consultar, clave) => {
    const [datos, setDatos] = useState(null);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState(null);
    const consultarRef = useRef(consultar);
    const ultima = useRef(0);
    consultarRef.current = consultar;

    const recargar = useCallback(async ({ silencioso = false } = {}) => {
        const numero = ++ultima.current;
        if (!silencioso) setCargando(true);
        try {
            const r = await consultarRef.current();
            if (numero !== ultima.current) return;
            setDatos(r);
            setError(null);
        } catch (e) {
            if (numero === ultima.current) setError(textoError(e));
        } finally {
            if (numero === ultima.current) setCargando(false);
        }
    }, []);

    useEffect(() => { recargar(); }, [recargar, clave]);
    return { datos, cargando, error, recargar };
};

/** Tarjetas (layouts) que el usuario puede cargar. */
export const useLayoutsCarga = () => {
    const { datos, ...resto } = useConsulta(() => api.obtenerLayouts(), 'layouts');
    return { layouts: datos || [], ...resto };
};

/** Historial con filtros. Se refresca solo mientras hay procesos en curso. */
export const useHistorialCarga = (filtros) => {
    const { datos, recargar, ...resto } = useConsulta(() => api.obtenerHistorial(filtros), JSON.stringify(filtros));
    const enCurso = (datos?.procesos || []).some((p) => p.estatus === ESTADO.EN_PROCESO);
    useEffect(() => {
        if (!enCurso) return undefined;
        const t = setInterval(() => recargar({ silencioso: true }), POLL_MS);
        return () => clearInterval(t);
    }, [enCurso, recargar]);
    return { historial: datos || { total: 0, procesos: [] }, recargar, ...resto };
};

/** Seguimiento de un proceso, con consulta periódica mientras está en curso. */
export const useSeguimientoCarga = (id) => {
    const { datos, recargar, ...resto } = useConsulta(() => api.obtenerProceso(id), id);
    const enCurso = datos?.proceso?.estatus === ESTADO.EN_PROCESO;
    useEffect(() => {
        if (!enCurso) return undefined;
        const t = setInterval(() => recargar({ silencioso: true }), POLL_MS);
        return () => clearInterval(t);
    }, [enCurso, recargar]);
    return { proceso: datos?.proceso || null, etapas: datos?.etapas || [], recargar, ...resto };
};
