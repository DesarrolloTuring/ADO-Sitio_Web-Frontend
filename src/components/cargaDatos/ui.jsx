/* eslint-disable react/prop-types */
// Piezas pequeñas del Módulo de Carga con el estilo de la app (botones purple-700, tarjetas blancas, pills de estatus).
import { motion, AnimatePresence } from 'framer-motion';
import { ESTADO } from './constantes';
import { X, AlertTriangle, RefreshCw } from 'lucide-react';
import { ESTATUS, VISTA_EN_COLA } from './constantes';

export const Encabezado = ({ titulo, subtitulo, children }) => (
    <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">{titulo}</h1>
            {subtitulo && <p className="text-gray-600">{subtitulo}</p>}
        </div>
        {children && <div className="flex items-center gap-2">{children}</div>}
    </div>
);

export const Boton = ({ variante = 'primario', icon: Icono, children, className = '', ...props }) => {
    const estilos = {
        primario: 'bg-purple-700 text-white hover:bg-purple-800 focus:ring-purple-600 shadow-sm',
        secundario: 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50 focus:ring-gray-300',
        suave: 'bg-purple-50 text-purple-700 hover:bg-purple-100 focus:ring-purple-200',
    };
    return (
        <button
            type="button"
            className={`inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-colors duration-200 focus:outline-none focus:ring-2 disabled:opacity-50 disabled:cursor-not-allowed ${estilos[variante]} ${className}`}
            {...props}
        >
            {Icono && <Icono className="w-4 h-4" />}
            {children}
        </button>
    );
};

export const EstatusPill = ({ estatus, enCola = false }) => {
    const vista = enCola && estatus === ESTADO.EN_PROCESO ? VISTA_EN_COLA : estatus; // en cola = EN_PROCESO que espera su turno
    const e = ESTATUS[vista] || { texto: estatus, clase: 'bg-gray-100 text-gray-700' };
    return (
        <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold whitespace-nowrap ${e.clase}`}>
            {vista === ESTADO.EN_PROCESO && <span className="w-1.5 h-1.5 rounded-full bg-blue-600 carga-pulso" />}
            {e.texto}
        </span>
    );
};

export const Chip = ({ children, color = 'gris' }) => {
    const colores = {
        gris: 'bg-gray-100 text-gray-700',
        morado: 'bg-purple-100 text-purple-800',
        indigo: 'bg-indigo-50 text-indigo-700',
        verde: 'bg-green-50 text-green-700',
    };
    return <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs ${colores[color]}`}>{children}</span>;
};

export const Kpi = ({ etiqueta, valor, color = 'text-gray-900', fondo = 'bg-gray-50', tamano = 'text-2xl' }) => (
    <div className={`rounded-xl ${fondo} px-4 py-3`}>
        <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide">{etiqueta}</div>
        <div className={`${tamano} font-bold mt-1 ${color}`}>{valor}</div>
    </div>
);

/** Dato con etiqueta pequeña arriba (detalle de una carga). */
export const Dato = ({ etiqueta, children }) => (
    <div>
        <div className="text-xs font-semibold uppercase tracking-wide text-gray-500">{etiqueta}</div>
        <div className="text-sm text-gray-900 mt-1">{children}</div>
    </div>
);

/** Mensaje cuando una consulta falla, con opción de reintentar. */
export const ErrorCarga = ({ mensaje, onReintentar }) => (
    <div className="bg-white rounded-xl shadow-sm border border-red-200 p-8 text-center">
        <AlertTriangle className="w-8 h-8 text-red-500 mx-auto mb-3" />
        <div className="text-gray-900 font-semibold">No se pudo cargar la información</div>
        <p className="text-sm text-gray-600 mt-1">{mensaje}</p>
        {onReintentar && <Boton variante="secundario" icon={RefreshCw} className="mt-4" onClick={onReintentar}>Reintentar</Boton>}
    </div>
);

/** Modal con el mismo marco que src/components/modalMessage.jsx pero con contenido libre. */
export const Modal = ({ abierto, onCerrar, icono, titulo, children, pie, ancho = 'max-w-md' }) => (
    <AnimatePresence>
        {abierto && (
            <div
                className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center"
                style={{ zIndex: 10001, backdropFilter: 'blur(4px)', WebkitBackdropFilter: 'blur(4px)' }}
                onClick={(e) => e.target === e.currentTarget && onCerrar?.()}
            >
                <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 20 }}
                    className={`bg-white rounded-xl shadow-xl w-full mx-4 overflow-hidden flex flex-col max-h-[90vh] ${ancho}`}
                >
                    <div className="flex items-center justify-between p-6 border-b border-gray-200">
                        <div className="flex items-center gap-3">
                            {icono}
                            <h3 className="text-lg font-semibold text-gray-900">{titulo}</h3>
                        </div>
                        {onCerrar && (
                            <button type="button" onClick={onCerrar} className="p-1 hover:bg-gray-100 rounded-md transition-colors duration-200">
                                <X className="w-5 h-5 text-gray-500" />
                            </button>
                        )}
                    </div>
                    <div className="p-6 overflow-y-auto">{children}</div>
                    {pie && <div className="flex gap-3 p-6 bg-gray-50 rounded-b-xl justify-end">{pie}</div>}
                </motion.div>
            </div>
        )}
    </AnimatePresence>
);
