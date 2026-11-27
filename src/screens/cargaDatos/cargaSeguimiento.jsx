// Carga de datos · Seguimiento de una carga o corrección: etapas en QA y Producción, detalle y registros.
import { useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { Activity, AlertTriangle, ArrowLeft, CheckCircle2, History, Info, Lock, RotateCcw, Upload } from 'lucide-react';
import PantallaCarga, { RUTA_CARGA } from '../../components/cargaDatos/PantallaCarga';
import SeguimientoEtapas from '../../components/cargaDatos/SeguimientoEtapas';
import { Boton, Chip, Dato, Encabezado, ErrorCarga, Kpi } from '../../components/cargaDatos/ui';
import { etiquetaTipo, ESTADO, TIPO, AMBIENTE } from '../../components/cargaDatos/constantes';
import { formatFecha, formatNumero, formatTamano, textoError, textoPeriodos } from '../../components/cargaDatos/formato';
import { Card } from '../../components/Card';
import LoadingSpinner from '../../components/loading';
import { useSeguimientoCarga } from '../../hooks/useCargaDatos';
import { reintentarProceso } from '../../api/carga';

const CargaSeguimiento = () => {
    const { procesoId } = useParams();
    const navigate = useNavigate();
    const agregado = useLocation().state?.agregado; // viene de la carga que agregó información a un periodo que ya tenía registros
    const { proceso, etapas, cargando, error, recargar } = useSeguimientoCarga(procesoId);
    const [copiado, setCopiado] = useState(false);
    const [reintentando, setReintentando] = useState(false);
    const [errorReintento, setErrorReintento] = useState(null);

    const volver = <Link to={`${RUTA_CARGA}/historial`} className="inline-flex items-center gap-2 text-sm font-semibold text-purple-700 hover:text-purple-900"><ArrowLeft className="w-4 h-4" /> Historial de cargas</Link>;
    if (cargando) return <PantallaCarga><LoadingSpinner /></PantallaCarga>;
    if (error || !proceso) return <PantallaCarga>{volver}<ErrorCarga mensaje={error || 'No se encontró la carga.'} onReintentar={recargar} /></PantallaCarga>;

    const correccion = proceso.tipo === TIPO.CORRECCION;
    const edicion = proceso.origen === 'EDICION';
    const enCurso = proceso.estatus === ESTADO.EN_PROCESO;
    const valor = (n) => (enCurso && proceso.ambientes[AMBIENTE.QA].estatus === ESTADO.EN_PROCESO ? '—' : formatNumero(n));
    const historial = `${RUTA_CARGA}/historial?layout=${proceso.layout.clave}`;

    const reintentar = async () => {
        setReintentando(true);
        setErrorReintento(null);
        try {
            await reintentarProceso(proceso.id);
            await recargar();
        } catch (e) {
            setErrorReintento(textoError(e));
        } finally {
            setReintentando(false);
        }
    };

    const copiar = () => {
        navigator.clipboard?.writeText(proceso.id).then(() => { setCopiado(true); setTimeout(() => setCopiado(false), 2000); }).catch(() => {});
    };

    return (
        <PantallaCarga>
            <div>
                <div className="mb-3">{volver}</div>
                <Encabezado titulo={edicion ? 'Seguimiento de la edición' : correccion ? 'Seguimiento de la corrección' : 'Seguimiento de la carga'} subtitulo={`${proceso.layout.tablero} · ${proceso.pestanas.join(', ')}`} />
            </div>

            {agregado && (
                <div className="flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 px-5 py-4 text-sm text-green-900">
                    <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0 mt-0.5" />
                    <div>
                        <div className="font-semibold">Se agregó información adicional a {textoPeriodos(agregado.periodos)}</div>
                        <div>{formatNumero(agregado.agregados)} registros nuevos; el periodo ahora tiene {formatNumero(agregado.total)} registros.</div>
                    </div>
                </div>
            )}

            {enCurso && (
                <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-900">
                    <Lock className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                    <div>
                        <div className="font-semibold">Actualización en curso: <span className="font-mono">{proceso.id}</span></div>
                        <div>Mientras tanto, {proceso.layout.tablero} no acepta otra carga. Puedes salir de esta pantalla y consultar el avance en el historial.</div>
                    </div>
                </div>
            )}

            {proceso.estatus === ESTADO.PENDIENTE_PROD && (
                <div className="flex items-start justify-between gap-4 rounded-xl border border-amber-200 bg-amber-50 px-5 py-4 flex-wrap">
                    <div className="flex items-start gap-3 text-sm text-amber-900">
                        <CheckCircle2 className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                        <div>
                            <div className="font-semibold">{edicion ? 'Cambios aplicados en QA' : correccion ? 'Corrección aplicada en QA' : 'Carga completada en QA'} · pendiente de pasar a Producción</div>
                            <div>Revisa la información en QA. Cuando esté bien, pásala a Producción desde el historial de cargas.</div>
                        </div>
                    </div>
                    <Boton icon={History} onClick={() => navigate(historial)}>Ir al historial de cargas</Boton>
                </div>
            )}

            {proceso.estatus === ESTADO.COMPLETADA && (
                <div className="flex items-start justify-between gap-4 rounded-xl border border-green-200 bg-green-50 px-5 py-4 flex-wrap">
                    <div className="flex items-start gap-3 text-sm text-green-900">
                        <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0 mt-0.5" />
                        <div>
                            <div className="font-semibold">{edicion ? 'Cambios aplicados' : correccion ? 'Corrección aplicada' : 'Carga completada'} en QA y Producción</div>
                            <div>La información ya está disponible para el tablero.</div>
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <Boton variante="secundario" icon={History} onClick={() => navigate(historial)}>Ver historial</Boton>
                        <Boton icon={Upload} onClick={() => navigate(RUTA_CARGA)}>Nueva carga</Boton>
                    </div>
                </div>
            )}

            {proceso.estatus === ESTADO.ERROR && (
                <div className="flex items-start justify-between gap-4 rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-900 flex-wrap">
                    <div className="flex items-start gap-3">
                        <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                        <div>
                            <div className="font-semibold">Uno de los ambientes terminó con error. Revisa el detalle de cada ambiente.</div>
                            {errorReintento && <div className="mt-1">{errorReintento}</div>}
                        </div>
                    </div>
                    {proceso.acciones?.reintentar && <Boton icon={RotateCcw} disabled={reintentando} onClick={reintentar}>{reintentando ? 'Reintentando…' : 'Reintentar'}</Boton>}
                </div>
            )}

            <Card title="Etapas por ambiente" subtitle={copiado ? 'ID de carga copiado' : 'Avance del procesamiento en QA y en Producción'} icon={Activity}>
                <SeguimientoEtapas proceso={proceso} etapas={etapas} onCopiar={copiar} />
            </Card>

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                <Card title="Detalle" subtitle={edicion ? 'Cambios hechos desde Edición de datos' : correccion ? 'Archivo corregido desde el historial' : 'Archivo enviado desde Carga de datos'} icon={Info}>
                    <div className="grid grid-cols-2 gap-5">
                        <Dato etiqueta="Tipo">{etiquetaTipo(proceso)}</Dato>
                        <Dato etiqueta="Tablero">{proceso.layout.tablero}</Dato>
                        <Dato etiqueta="Pestañas">{proceso.pestanas.join(', ')}</Dato>
                        <Dato etiqueta="Periodos">
                            {proceso.periodos.length <= 6
                                ? <div className="flex gap-1 flex-wrap">{proceso.periodos.map((p) => <Chip key={p.clave} color="morado">{p.texto}</Chip>)}</div>
                                : textoPeriodos(proceso.periodos)}
                        </Dato>
                        {!edicion && <Dato etiqueta="Archivo"><span className="break-all">{proceso.archivo.nombre}</span> <span className="text-gray-400">· {formatTamano(proceso.archivo.tamano)}</span></Dato>}
                        {correccion && proceso.corrigeA && <Dato etiqueta="Corrige a"><span className="font-mono text-xs">{proceso.corrigeA}</span></Dato>}
                        <Dato etiqueta="Usuario">{proceso.usuario}</Dato>
                        <Dato etiqueta={edicion ? 'Fecha y hora' : 'Fecha y hora de envío'}>{formatFecha(proceso.fecha)}</Dato>
                    </div>
                </Card>

                <Card title="Registros" subtitle="Resultado del procesamiento" icon={CheckCircle2}>
                    {correccion ? (
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                            <Kpi etiqueta="Recibidos" valor={formatNumero(proceso.registros.recibidos)} />
                            <Kpi etiqueta="Actualizaciones" valor={valor(proceso.registros.actualizaciones)} color="text-amber-700" fondo="bg-amber-50" />
                            {proceso.registros.bajas > 0
                                ? <Kpi etiqueta="Bajas" valor={valor(proceso.registros.bajas)} color="text-red-700" fondo="bg-red-50" />
                                : <Kpi etiqueta="Sin cambios" valor={valor(proceso.registros.recibidos - proceso.registros.actualizaciones)} color="text-gray-600" />}
                        </div>
                    ) : (
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                            <Kpi etiqueta="Recibidos" valor={formatNumero(proceso.registros.recibidos)} />
                            <Kpi etiqueta="Insertados" valor={valor(proceso.registros.altas)} color="text-green-700" fondo="bg-green-50" />
                            {proceso.registros.actualizaciones > 0 && <Kpi etiqueta="Actualizaciones" valor={valor(proceso.registros.actualizaciones)} color="text-amber-700" fondo="bg-amber-50" />}
                            {proceso.registros.bajas > 0 && <Kpi etiqueta="Bajas" valor={valor(proceso.registros.bajas)} color="text-red-700" fondo="bg-red-50" />}
                        </div>
                    )}
                </Card>
            </div>
        </PantallaCarga>
    );
};

export default CargaSeguimiento;
