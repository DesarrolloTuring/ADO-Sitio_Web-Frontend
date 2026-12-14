/* eslint-disable react/prop-types */
// Tarjeta de un tablero en "Cargas disponibles": un layout, un archivo, un tablero (acuerdo del 23/10).
import { useNavigate } from 'react-router-dom';
import { ESTADO } from './constantes';
import { FileSpreadsheet, Layers, Clock, Upload, Download, Eye } from 'lucide-react';
import { Boton, Chip, EstatusPill } from './ui';
import { formatFecha } from './formato';
import { RUTA_CARGA } from './PantallaCarga';

const TarjetaLayout = ({ layout, onDescargarPlantilla, descargando }) => {
    const navigate = useNavigate();
    const { hojas, ultimaCarga, procesoActivo } = layout;
    const totalColumnas = hojas.reduce((s, h) => s + h.columnas.length, 0);

    let accion;
    if (procesoActivo?.estatus === ESTADO.EN_PROCESO) {
        accion = <Boton variante="suave" icon={Eye} className="flex-1" onClick={() => navigate(`${RUTA_CARGA}/seguimiento/${procesoActivo.id}`)}>Ver seguimiento</Boton>;
    } else {
        // Con una carga pendiente de Producción también se puede subir más información; pasarla a Producción es desde el historial.
        accion = <Boton icon={Upload} className="flex-1" onClick={() => navigate(`${RUTA_CARGA}/archivo/${layout.clave}`)}>Cargar archivo</Boton>;
    }

    return (
        <div className="rounded-xl p-5 flex flex-col gap-3 bg-white border border-gray-200 shadow-sm hover:shadow-md transition-all duration-200">
            <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0">
                    <div className="w-9 h-9 shrink-0 rounded-lg flex items-center justify-center bg-indigo-50 text-indigo-600">
                        <FileSpreadsheet className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                        <div className="font-semibold leading-tight text-gray-900">{layout.tablero.nombre}</div>
                        <div className="text-xs text-gray-500 mt-0.5">
                            {hojas.length === 1 ? '1 pestaña' : `${hojas.length} pestañas`} · {totalColumnas} columnas · {{ TRIMESTRAL: 'trimestral', ANUAL: 'anual' }[layout.periodicidad] || 'mensual'}
                        </div>
                    </div>
                </div>
                {procesoActivo && <EstatusPill estatus={procesoActivo.estatus} enCola={procesoActivo.enCola} />}
            </div>

            {hojas.length > 1 && (
                <div className="flex items-center gap-1.5 flex-wrap text-xs">
                    <span className="text-gray-500 flex items-center gap-1"><Layers className="w-3 h-3" /> Pestañas:</span>
                    {hojas.map((h) => <Chip key={h.nombre}>{h.pestana || h.nombre}</Chip>)}
                </div>
            )}

            <div className="text-xs text-gray-500 border-t border-gray-100 pt-3 mt-auto space-y-1">
                <div className="flex items-start gap-1.5">
                    <Clock className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span>{ultimaCarga ? `Última carga: ${formatFecha(ultimaCarga.fecha)} · ${ultimaCarga.usuario}` : 'Sin cargas previas.'}</span>
                </div>
                <div className="pl-5">
                    Datos hasta:{' '}
                    {hojas.map((h, i) => (
                        <span key={h.nombre} className="font-semibold text-gray-700">
                            {hojas.length > 1 ? `${h.nombre} ` : ''}{h.periodoVigente?.texto || '—'}{i < hojas.length - 1 ? ' · ' : ''}
                        </span>
                    ))}
                </div>
            </div>

            <div className="flex gap-2">
                {accion}
                <Boton variante="secundario" icon={Download} disabled={descargando} onClick={() => onDescargarPlantilla(layout)} title="Descargar la plantilla del layout">
                    Layout
                </Boton>
            </div>
        </div>
    );
};

export default TarjetaLayout;
