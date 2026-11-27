// Carga de datos · Historial: estatus por ambiente y acciones (Pasar a Producción, Descargar, Corregir).
import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Check, ChevronLeft, ChevronRight, Clock, Download, FilePenLine, FileSpreadsheet, History, Loader2, RefreshCw, Rocket, RotateCcw, Search, X } from 'lucide-react';
import PantallaCarga, { PestanasCarga, RUTA_CARGA } from '../../components/cargaDatos/PantallaCarga';
import ModalPasarProduccion from '../../components/cargaDatos/ModalPasarProduccion';
import { Boton, Encabezado, ErrorCarga, EstatusPill } from '../../components/cargaDatos/ui';
import { ESTATUS, TIPOS_PROCESO, etiquetaTipo, ESTADO, TIPO, LISTA_AMBIENTES } from '../../components/cargaDatos/constantes';
import { formatFecha, formatNumero, guardarArchivo, textoError } from '../../components/cargaDatos/formato';
import { Card } from '../../components/Card';
import LoadingSpinner from '../../components/loading';
import ModalMessage from '../../components/modalMessage';
import { useHistorialCarga, useLayoutsCarga } from '../../hooks/useCargaDatos';
import { descargarProceso, pasarAProduccion, reintentarProceso } from '../../api/carga';

const TAMANO = 50;
const selectClase = 'h-10 px-3 bg-white border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500';
const ESTATUS_FILTRO = [ESTADO.EN_PROCESO, ESTADO.PENDIENTE_PROD, ESTADO.COMPLETADA, ESTADO.ERROR];

const Ambiente = ({ estatus }) => { // eslint-disable-line react/prop-types
    if (estatus === ESTADO.EN_PROCESO) return <span className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700"><Loader2 className="w-3.5 h-3.5 animate-spin" />En proceso</span>;
    if (estatus === ESTADO.ERROR) return <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-700"><X className="w-3.5 h-3.5" />Error</span>;
    if (estatus === ESTADO.PENDIENTE) return <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700"><Clock className="w-3.5 h-3.5" />Pendiente</span>;
    return <span className="inline-flex items-center gap-1 text-xs font-semibold text-green-700"><Check className="w-3.5 h-3.5" />OK</span>;
};

const textoRegistros = (p) => {
    const bajas = p.registros.bajas > 0 ? ` · ${formatNumero(p.registros.bajas)} ${p.registros.bajas === 1 ? 'baja' : 'bajas'}` : '';
    return (p.tipo === TIPO.CORRECCION
        ? `${formatNumero(p.registros.actualizaciones)} act. de ${formatNumero(p.registros.recibidos)} registros${bajas}`
        : `${formatNumero(p.registros.recibidos)} registros${bajas}`);
};

const CargaHistorial = () => {
    const navigate = useNavigate();
    const [params] = useSearchParams();
    const { layouts } = useLayoutsCarga();
    const [busqueda, setBusqueda] = useState('');
    const [filtros, setFiltros] = useState({ layout: params.get('layout') || '', tipo: '', estatus: '', texto: '', pagina: 1, tamano: TAMANO });
    const { historial, cargando, error, recargar } = useHistorialCarga(filtros);
    const [aProduccion, setAProduccion] = useState(null);
    const [enviando, setEnviando] = useState(false);
    const [descargando, setDescargando] = useState(null);
    const [reintentando, setReintentando] = useState(null);
    const [aviso, setAviso] = useState(null);

    useEffect(() => {
        const t = setTimeout(() => setFiltros((f) => (f.texto === busqueda ? f : { ...f, texto: busqueda, pagina: 1 })), 400);
        return () => clearTimeout(t);
    }, [busqueda]);

    const cambiar = (campo, valor) => setFiltros((f) => ({ ...f, [campo]: valor, pagina: 1 }));
    const paginas = Math.max(1, Math.ceil(historial.total / TAMANO));

    const confirmarProduccion = async () => {
        setEnviando(true);
        try {
            const proceso = await pasarAProduccion(aProduccion.id);
            setAProduccion(null);
            navigate(`${RUTA_CARGA}/seguimiento/${proceso.id}`);
        } catch (e) {
            setAProduccion(null);
            setAviso(textoError(e));
            recargar();
        } finally {
            setEnviando(false);
        }
    };

    const reintentar = async (p) => {
        setReintentando(p.id);
        try {
            const proceso = await reintentarProceso(p.id);
            navigate(`${RUTA_CARGA}/seguimiento/${proceso.id}`);
        } catch (e) {
            setAviso(textoError(e));
            recargar();
        } finally {
            setReintentando(null);
        }
    };

    const descargar = async (p) => {
        setDescargando(p.id);
        try {
            guardarArchivo(await descargarProceso(p.id), `${p.layout.clave}_${p.id}.xlsx`);
        } catch (e) {
            setAviso(textoError(e));
        } finally {
            setDescargando(null);
        }
    };

    return (
        <PantallaCarga>
            <Encabezado titulo="Carga de datos" subtitulo="Sube el archivo de cada tablero con su layout. Solo se cargan registros nuevos: primero en QA y después en Producción." />
            <PestanasCarga activa="historial" />

            <Card title="Historial de cargas" subtitle="Cargas y correcciones, con su estatus en QA y en Producción" icon={History}>
                <div className="flex items-end gap-3 flex-wrap mb-4">
                    <div className="relative flex-1 min-w-[220px]">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input value={busqueda} onChange={(e) => setBusqueda(e.target.value)} placeholder="Buscar por ID de carga, archivo o usuario" className={`${selectClase} w-full pl-9`} />
                    </div>
                    <select value={filtros.layout} onChange={(e) => cambiar('layout', e.target.value)} className={selectClase}>
                        <option value="">Todos los tableros</option>
                        {layouts.map((l) => <option key={l.clave} value={l.clave}>{l.tablero.nombre}</option>)}
                    </select>
                    <select value={filtros.tipo} onChange={(e) => cambiar('tipo', e.target.value)} className={selectClase}>
                        <option value="">Todos los tipos</option>
                        {Object.entries(TIPOS_PROCESO).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                    </select>
                    <select value={filtros.estatus} onChange={(e) => cambiar('estatus', e.target.value)} className={selectClase}>
                        <option value="">Todos los estatus</option>
                        {ESTATUS_FILTRO.map((k) => <option key={k} value={k}>{ESTATUS[k].texto}</option>)}
                    </select>
                    <Boton variante="secundario" icon={RefreshCw} onClick={() => recargar()}>Actualizar</Boton>
                </div>

                {cargando && <LoadingSpinner />}
                {!cargando && error && <ErrorCarga mensaje={error} onReintentar={recargar} />}
                {!cargando && !error && (
                    <>
                        <div className="overflow-auto border border-gray-200 rounded-lg">
                            <table className="tabla-compacta">
                                <thead>
                                    <tr>
                                        <th>ID de carga y tipo</th><th>Tablero</th><th>Periodos</th><th>Usuario y fecha</th><th>Registros</th><th>Estatus (QA / PROD)</th>
                                        <th className="sticky right-0 z-[2] bg-[#f8fafc] shadow-[-8px_0_8px_-8px_rgba(0,0,0,0.25)]">Acciones</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {historial.procesos.map((p) => (
                                        <tr key={p.id} className="cursor-pointer" onClick={() => navigate(`${RUTA_CARGA}/seguimiento/${p.id}`)}>
                                            <td className="whitespace-nowrap">
                                                <div className="font-mono text-[11px] text-purple-700 font-semibold">{p.id}</div>
                                                <span className="inline-flex items-center gap-1 text-xs text-gray-700 mt-0.5">
                                                    {p.tipo === TIPO.CORRECCION ? <FilePenLine className="w-3.5 h-3.5 text-amber-600" /> : <FileSpreadsheet className="w-3.5 h-3.5 text-indigo-600" />}
                                                    {etiquetaTipo(p)}
                                                </span>
                                            </td>
                                            <td className="whitespace-nowrap">
                                                <div className="font-semibold text-gray-900">{p.layout.tablero}</div>
                                                {p.pestanas.length > 0 && <div className="text-[11px] text-gray-500 leading-tight">{p.pestanas.join(' · ')}</div>}
                                            </td>
                                            <td className="whitespace-nowrap text-xs">
                                                {p.periodos.length <= 3 ? p.periodos.map((x) => <div key={x.clave}>{x.texto}</div>) : (
                                                    <>
                                                        <div>{p.periodos[0].texto} a {p.periodos[p.periodos.length - 1].texto}</div>
                                                        <div className="text-[11px] text-gray-500">{p.periodos.length} periodos</div>
                                                    </>
                                                )}
                                            </td>
                                            <td className="whitespace-nowrap">
                                                <div>{p.usuario}</div>
                                                <div className="text-[11px] text-gray-500">{formatFecha(p.fecha)}</div>
                                            </td>
                                            <td className="whitespace-nowrap text-xs">{textoRegistros(p)}</td>
                                            <td className="whitespace-nowrap">
                                                <EstatusPill estatus={p.estatus} />
                                                <div className="flex items-center gap-3 mt-1">
                                                    {LISTA_AMBIENTES.map((a) => (
                                                        <span key={a} className="inline-flex items-center gap-1 text-xs"><span className="font-semibold text-gray-500">{a}</span><Ambiente estatus={p.ambientes[a].estatus} /></span>
                                                    ))}
                                                </div>
                                            </td>
                                            <td className="sticky right-0 z-[1] bg-inherit shadow-[-8px_0_8px_-8px_rgba(0,0,0,0.25)]" onClick={(e) => e.stopPropagation()}>
                                                <div className="flex flex-col gap-2">
                                                    {p.acciones?.pasarAProduccion && (
                                                        <Boton icon={Rocket} className="!px-3 !py-1.5 text-xs whitespace-nowrap justify-center" onClick={() => setAProduccion(p)}>Pasar a Producción</Boton>
                                                    )}
                                                    <div className="flex gap-2">
                                                        {p.acciones?.reintentar && (
                                                            <Boton variante="secundario" icon={reintentando === p.id ? Loader2 : RotateCcw} disabled={reintentando === p.id} className="!px-3 !py-1.5 text-xs whitespace-nowrap" onClick={() => reintentar(p)}>Reintentar</Boton>
                                                        )}
                                                        {p.acciones?.descargar && (
                                                            <Boton variante="secundario" icon={descargando === p.id ? Loader2 : Download} disabled={descargando === p.id} className="!px-3 !py-1.5 text-xs whitespace-nowrap" onClick={() => descargar(p)}>Descargar</Boton>
                                                        )}
                                                        {p.acciones?.corregir && (
                                                            <Boton variante="secundario" icon={FilePenLine} className="!px-3 !py-1.5 text-xs whitespace-nowrap" onClick={() => navigate(`${RUTA_CARGA}/correccion/${p.id}`)}>Subir corrección</Boton>
                                                        )}
                                                    </div>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                    {historial.procesos.length === 0 && (
                                        <tr><td colSpan={7} className="text-center text-gray-500 py-10">No hay cargas que coincidan con los filtros.</td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                        <div className="flex items-center justify-between gap-3 mt-3 text-xs text-gray-500 flex-wrap">
                            <span>{formatNumero(historial.total)} cargas · Haz clic en una fila para ver su seguimiento.</span>
                            {paginas > 1 && (
                                <div className="flex items-center gap-2">
                                    <Boton variante="secundario" icon={ChevronLeft} className="!px-2 !py-1" disabled={filtros.pagina <= 1} onClick={() => setFiltros((f) => ({ ...f, pagina: f.pagina - 1 }))} />
                                    <span>Página {filtros.pagina} de {paginas}</span>
                                    <Boton variante="secundario" icon={ChevronRight} className="!px-2 !py-1" disabled={filtros.pagina >= paginas} onClick={() => setFiltros((f) => ({ ...f, pagina: f.pagina + 1 }))} />
                                </div>
                            )}
                        </div>
                    </>
                )}
            </Card>

            <ModalPasarProduccion proceso={aProduccion} enviando={enviando} onCancelar={() => setAProduccion(null)} onConfirmar={confirmarProduccion} />
            <ModalMessage isOpen={Boolean(aviso)} message={aviso} type="error" textBtn1="Aceptar" btn1={() => setAviso(null)} onClose={() => setAviso(null)} />
        </PantallaCarga>
    );
};

export default CargaHistorial;
