// Carga de datos · Carga de archivo: selección, prevalidación y envío a QA (después se pasa a Producción desde el historial).
import { useEffect, useState } from 'react';
import { ESTADO } from '../../components/cargaDatos/constantes';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Columns3, Download, Eye, FileSpreadsheet, Info, Loader2, Server, Upload } from 'lucide-react';
import PantallaCarga, { RUTA_CARGA } from '../../components/cargaDatos/PantallaCarga';
import SeleccionArchivo from '../../components/cargaDatos/SeleccionArchivo';
import TablaEstructura from '../../components/cargaDatos/TablaEstructura';
import PasosPrevalidacion from '../../components/cargaDatos/PasosPrevalidacion';
import DetallePrevalidacion from '../../components/cargaDatos/DetallePrevalidacion';
import { ResultadoError, ResumenExito } from '../../components/cargaDatos/ResultadoPrevalidacion';
import { Boton, Encabezado, ErrorCarga } from '../../components/cargaDatos/ui';
import { formatNumero, guardarArchivo, textoError } from '../../components/cargaDatos/formato';
import { Card } from '../../components/Card';
import LoadingSpinner from '../../components/loading';
import ModalMessage from '../../components/modalMessage';
import { useLayoutsCarga } from '../../hooks/useCargaDatos';
import { descargarPlantilla, enviarCarga, prevalidarArchivo } from '../../api/carga';

const CargaArchivo = () => {
    const { clave } = useParams();
    const navigate = useNavigate();
    const { layouts, cargando, error, recargar } = useLayoutsCarga();
    const layout = layouts.find((l) => l.clave === clave);
    const [archivo, setArchivo] = useState(null);
    const [elegidas, setElegidas] = useState([]);
    const [paso, setPaso] = useState('seleccion');
    const [resultado, setResultado] = useState(null);
    const [previo, setPrevio] = useState(null);
    const [aviso, setAviso] = useState(null);

    useEffect(() => { if (layout) setElegidas(layout.hojas.map((h) => h.nombre)); }, [layout?.clave]); // eslint-disable-line react-hooks/exhaustive-deps

    const volver = <Link to={RUTA_CARGA} className="inline-flex items-center gap-2 text-sm font-semibold text-purple-700 hover:text-purple-900"><ArrowLeft className="w-4 h-4" /> Volver a las cargas</Link>;

    if (cargando) return <PantallaCarga><LoadingSpinner /></PantallaCarga>;
    if (error) return <PantallaCarga>{volver}<ErrorCarga mensaje={error} onReintentar={recargar} /></PantallaCarga>;
    if (!layout) {
        return (
            <PantallaCarga>
                {volver}
                <ErrorCarga mensaje="Esta carga no existe o no está disponible para tu grupo." />
            </PantallaCarga>
        );
    }

    // Solo bloquea una carga que se está procesando; con una pendiente de Producción se puede seguir subiendo información.
    const bloqueo = layout.procesoActivo?.estatus === ESTADO.EN_PROCESO ? layout.procesoActivo : null;
    const totalColumnas = layout.hojas.reduce((s, h) => s + h.columnas.length, 0);

    const reiniciar = () => { setArchivo(null); setResultado(null); setPaso('seleccion'); };
    const elegir = (f) => { if (f) { setArchivo(f); setResultado(null); setPaso('seleccion'); } };

    const plantilla = async () => {
        try {
            guardarArchivo(await descargarPlantilla(layout.clave), `LAYOUT_${layout.clave}.xlsx`);
        } catch (e) {
            setAviso(textoError(e));
        }
    };

    const prevalidar = async () => {
        setPaso('validando');
        setPrevio(null);
        try {
            // El resultado se muestra cuando termina el avance por reglas, que se detiene en la que falló.
            setPrevio(await prevalidarArchivo(layout.clave, archivo, elegidas));
        } catch (e) {
            setAviso(textoError(e));
            setPaso('seleccion');
        }
    };

    const confirmar = async () => {
        setPaso('enviando');
        try {
            const proceso = await enviarCarga(layout.clave, archivo, elegidas);
            // Mismo flujo que una carga nueva; si agregó información a un periodo con registros, el seguimiento lo indica.
            navigate(`${RUTA_CARGA}/seguimiento/${proceso.id}`, { state: proceso.agregado ? { agregado: proceso.agregado } : undefined });
        } catch (e) {
            setAviso(textoError(e));
            setPaso('exito');
        }
    };

    const noElegidas = resultado ? layout.hojas.filter((h) => !resultado.hojas.some((r) => r.nombre === h.nombre)).map((h) => h.pestana || h.nombre) : [];

    return (
        <PantallaCarga>
            <div>
                <div className="mb-3">{volver}</div>
                <Encabezado titulo={layout.tablero.nombre} subtitulo={`Carga de archivo · ${layout.hojas.length === 1 ? '1 pestaña' : `${layout.hojas.length} pestañas`} · ${totalColumnas} columnas · solo se agregan registros nuevos`}>
                    <Boton variante="secundario" icon={Download} onClick={plantilla}>Descargar layout</Boton>
                </Encabezado>
                <div className="flex items-center gap-1.5 flex-wrap mt-3 text-sm text-gray-500">
                    <Server className="w-3.5 h-3.5" /> Se carga primero en QA y después en Producción
                </div>
            </div>

            {bloqueo && (
                <div className="flex items-center justify-between gap-4 rounded-xl border border-blue-200 bg-blue-50 px-5 py-4 flex-wrap">
                    <div className="flex items-center gap-3 text-sm text-blue-900">
                        <Info className="w-5 h-5 text-blue-700" />
                        <span>Hay una carga en proceso para este tablero (<span className="font-mono">{bloqueo.id}</span>). Espera a que termine para subir otro archivo.</span>
                    </div>
                    <Boton variante="secundario" icon={Eye} onClick={() => navigate(`${RUTA_CARGA}/seguimiento/${bloqueo.id}`)}>Ver seguimiento</Boton>
                </div>
            )}

            {(paso === 'seleccion' || paso === 'validando') && (
                <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
                    <div className="xl:col-span-3 space-y-6">
                        {paso === 'validando' ? <PasosPrevalidacion resultado={previo} onTerminar={() => { setResultado(previo); setPaso(previo.ok ? 'exito' : 'error'); }} /> : (
                            <Card title="Archivo" subtitle="Selecciona el archivo de Excel con la información a cargar" icon={FileSpreadsheet}>
                                <SeleccionArchivo archivo={archivo} onElegir={elegir} onQuitar={reiniciar} hojas={layout.hojas} elegidas={elegidas} onCambiarPestanas={setElegidas} deshabilitado={Boolean(bloqueo)} />
                                <div className="flex justify-end mt-6">
                                    <Boton icon={Upload} disabled={!archivo || !elegidas.length || Boolean(bloqueo)} onClick={prevalidar} className="px-8">Cargar</Boton>
                                </div>
                            </Card>
                        )}
                    </div>
                    <div className="xl:col-span-2">
                        <Card title="Estructura esperada" subtitle="Pestañas y columnas que se leen del archivo" icon={Columns3}>
                            <TablaEstructura layout={layout} />
                        </Card>
                    </div>
                </div>
            )}

            {paso === 'error' && resultado && (
                <ResultadoError resultado={resultado} ejemploNombre={layout.nomenclatura.ejemplo} onDescargarPlantilla={plantilla} onElegirOtro={reiniciar} />
            )}

            {(paso === 'exito' || paso === 'enviando') && resultado && (
                <ResumenExito resultado={resultado}>
                    {noElegidas.length > 0 && <div className="text-sm text-amber-700">{noElegidas.join(', ')} no se cargará en esta ocasión.</div>}
                    <div className="text-sm text-gray-600">
                        Se cargarán <strong>{formatNumero(resultado.conteo.registros)} registros</strong> en QA; después se pasan a Producción desde el historial.
                    </div>
                    <DetallePrevalidacion resultado={resultado} />
                    <div className="flex gap-3 justify-end">
                        <Boton variante="secundario" onClick={reiniciar} disabled={paso === 'enviando'}>Cancelar</Boton>
                        <Boton icon={paso === 'enviando' ? Loader2 : Upload} onClick={confirmar} disabled={paso === 'enviando'} className="px-8">
                            {paso === 'enviando' ? 'Enviando…' : 'Cargar en QA'}
                        </Boton>
                    </div>
                </ResumenExito>
            )}

            <ModalMessage isOpen={Boolean(aviso)} message={aviso} type="error" textBtn1="Aceptar" btn1={() => setAviso(null)} onClose={() => setAviso(null)} />
        </PantallaCarga>
    );
};

export default CargaArchivo;
