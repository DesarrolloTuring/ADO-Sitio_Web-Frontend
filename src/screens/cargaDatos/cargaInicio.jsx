// Carga de datos · Cargas disponibles: una tarjeta por tablero, solo las del grupo TABLEAU_* del usuario.
import { useMemo, useState } from 'react';
import { ESTADO } from '../../components/cargaDatos/constantes';
import { Search } from 'lucide-react';
import PantallaCarga, { PestanasCarga } from '../../components/cargaDatos/PantallaCarga';
import TarjetaLayout from '../../components/cargaDatos/TarjetaLayout';
import { Encabezado, ErrorCarga, Kpi } from '../../components/cargaDatos/ui';
import { guardarArchivo, textoError } from '../../components/cargaDatos/formato';
import LoadingSpinner from '../../components/loading';
import ModalMessage from '../../components/modalMessage';
import { useLayoutsCarga } from '../../hooks/useCargaDatos';
import { descargarPlantilla } from '../../api/carga';

const CargaInicio = () => {
    const { layouts, cargando, error, recargar } = useLayoutsCarga();
    const [filtro, setFiltro] = useState('');
    const [descargando, setDescargando] = useState(false);
    const [aviso, setAviso] = useState(null);

    const grupos = useMemo(() => {
        const texto = filtro.trim().toLowerCase();
        const mapa = new Map();
        layouts
            .filter((l) => !texto || l.tablero.nombre.toLowerCase().includes(texto))
            .forEach((l) => {
                if (!mapa.has(l.grupo.nombre)) mapa.set(l.grupo.nombre, []);
                mapa.get(l.grupo.nombre).push(l);
            });
        return [...mapa.entries()];
    }, [layouts, filtro]);

    const plantilla = async (layout) => {
        setDescargando(true);
        try {
            guardarArchivo(await descargarPlantilla(layout.clave), `LAYOUT_${layout.clave}.xlsx`);
        } catch (e) {
            setAviso(textoError(e));
        } finally {
            setDescargando(false);
        }
    };

    const enProceso = layouts.filter((l) => l.procesoActivo?.estatus === ESTADO.EN_PROCESO).length;
    const pendientesProd = layouts.filter((l) => l.procesoActivo?.estatus === ESTADO.PENDIENTE_PROD).length;

    return (
        <PantallaCarga>
            <Encabezado titulo="Carga de datos" subtitulo="Sube el archivo de cada tablero con su layout. Solo se cargan registros nuevos: primero en QA y después en Producción." />
            <PestanasCarga activa="disponibles" />

            {cargando && <LoadingSpinner />}
            {!cargando && error && <ErrorCarga mensaje={error} onReintentar={recargar} />}
            {!cargando && !error && (
                <>
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 space-y-4">
                        <div className="flex items-center justify-end">
                            <div className="relative w-full sm:w-72">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                <input
                                    value={filtro}
                                    onChange={(e) => setFiltro(e.target.value)}
                                    placeholder="Buscar tablero"
                                    className="w-full h-10 pl-9 pr-3 bg-white border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                                />
                            </div>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                            <Kpi etiqueta="Tableros disponibles" valor={layouts.length} />
                            <Kpi etiqueta="En proceso" valor={enProceso} color="text-blue-700" fondo="bg-blue-50" />
                            <Kpi etiqueta="Pendientes de Producción" valor={pendientesProd} color="text-amber-700" fondo="bg-amber-50" />
                        </div>
                    </div>

                    {layouts.length === 0 && (
                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center text-gray-500">No tienes tableros asignados para carga de datos.</div>
                    )}
                    {layouts.length > 0 && grupos.length === 0 && (
                        <div className="text-center text-gray-500 py-12">No hay tableros que coincidan con la búsqueda.</div>
                    )}
                    {grupos.map(([grupo, lista]) => (
                        <section key={grupo} className="space-y-3">
                            <div className="flex items-center gap-3 flex-wrap">
                                <h2 className="text-lg font-bold text-gray-900">{grupo}</h2>
                                <span className="text-xs text-gray-500">{lista.length} {lista.length === 1 ? 'tablero' : 'tableros'}</span>
                                <div className="flex-1 border-t border-gray-200" />
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-4">
                                {lista.map((l) => <TarjetaLayout key={l.clave} layout={l} onDescargarPlantilla={plantilla} descargando={descargando} />)}
                            </div>
                        </section>
                    ))}
                </>
            )}

            <ModalMessage isOpen={Boolean(aviso)} message={aviso} type="error" textBtn1="Aceptar" btn1={() => setAviso(null)} onClose={() => setAviso(null)} />
        </PantallaCarga>
    );
};

export default CargaInicio;
