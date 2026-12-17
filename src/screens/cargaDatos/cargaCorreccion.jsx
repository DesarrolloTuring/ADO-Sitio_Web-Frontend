// Carga de datos · Corrección (acuerdo del 23/10): se sube el archivo descargado del historial, con la columna ID.
// Escenario B: solo actualiza los registros descargados, comparando por ID; no admite altas ni bajas. Pasa primero por QA.
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Download, FileSpreadsheet, History, Loader2, Upload } from 'lucide-react';
import PantallaCarga, { RUTA_CARGA } from '../../components/cargaDatos/PantallaCarga';
import SeleccionArchivo from '../../components/cargaDatos/SeleccionArchivo';
import PasosPrevalidacion from '../../components/cargaDatos/PasosPrevalidacion';
import { ResultadoError, ResumenExito } from '../../components/cargaDatos/ResultadoPrevalidacion';
import { Boton, Dato, Encabezado, ErrorCarga } from '../../components/cargaDatos/ui';
import { formatFecha, formatNumero, guardarArchivo, textoError, textoPeriodos } from '../../components/cargaDatos/formato';
import { Card } from '../../components/Card';
import LoadingSpinner from '../../components/loading';
import ModalMessage from '../../components/modalMessage';
import { useSeguimientoCarga } from '../../hooks/useCargaDatos';
import { descargarProceso, enviarCorreccion, prevalidarCorreccion } from '../../api/carga';

const CargaCorreccion = () => {
    const { procesoId } = useParams();
    const navigate = useNavigate();
    const { proceso: original, cargando, error, recargar } = useSeguimientoCarga(procesoId);
    const [archivo, setArchivo] = useState(null);
    const [paso, setPaso] = useState('seleccion');
    const [resultado, setResultado] = useState(null);
    const [previo, setPrevio] = useState(null);
    const [confirmado, setConfirmado] = useState(false);
    const [aviso, setAviso] = useState(null);

    const volver = <Link to={`${RUTA_CARGA}/historial`} className="inline-flex items-center gap-2 text-sm font-semibold text-purple-700 hover:text-purple-900"><ArrowLeft className="w-4 h-4" /> Historial de cargas</Link>;

    if (cargando) return <PantallaCarga><LoadingSpinner /></PantallaCarga>;
    if (error) return <PantallaCarga>{volver}<ErrorCarga mensaje={error} onReintentar={recargar} /></PantallaCarga>;
    if (!original?.acciones?.corregir && paso === 'seleccion') {
        return (
            <PantallaCarga>
                {volver}
                <ErrorCarga mensaje="Esta carga no se puede corregir ahora: debe haber terminado de procesarse y el tablero no debe tener otra carga en proceso." />
            </PantallaCarga>
        );
    }

    const reiniciar = () => { setArchivo(null); setResultado(null); setConfirmado(false); setPaso('seleccion'); };

    const descargar = async () => {
        try {
            guardarArchivo(await descargarProceso(original.id), `${original.layout.clave}_${original.id}.xlsx`);
        } catch (e) {
            setAviso(textoError(e));
        }
    };

    const prevalidar = async () => {
        setPaso('validando');
        setPrevio(null);
        try {
            setPrevio(await prevalidarCorreccion(original.id, archivo));
        } catch (e) {
            setAviso(textoError(e));
            setPaso('seleccion');
        }
    };

    const confirmar = async () => {
        setPaso('enviando');
        try {
            const proceso = await enviarCorreccion(original.id, archivo);
            navigate(`${RUTA_CARGA}/seguimiento/${proceso.id}`);
        } catch (e) {
            setAviso(textoError(e));
            setPaso('exito');
        }
    };

    return (
        <PantallaCarga>
            <div>
                <div className="mb-3">{volver}</div>
                <Encabezado titulo="Corregir carga" subtitulo={`${original.layout.tablero} · sube el archivo descargado del historial, con la columna ID`} />
            </div>

            <Card title="Carga a corregir" subtitle="Los registros se comparan por su ID" icon={History}>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
                    <Dato etiqueta="ID de carga"><span className="font-mono text-xs break-all">{original.id}</span></Dato>
                    <Dato etiqueta="Archivo"><span className="break-all">{original.archivo.nombre}</span></Dato>
                    <Dato etiqueta="Periodos">{textoPeriodos(original.periodos)}</Dato>
                    <Dato etiqueta="Registros">{formatNumero(original.registros.recibidos)}</Dato>
                    <Dato etiqueta="Pestañas">{original.pestanas.join(', ')}</Dato>
                    <Dato etiqueta="Usuario">{original.usuario}</Dato>
                    <Dato etiqueta="Fecha y hora">{formatFecha(original.fecha)}</Dato>
                    <div className="flex items-end"><Boton variante="secundario" icon={Download} onClick={descargar}>Descargar datos</Boton></div>
                </div>
            </Card>

            {paso === 'seleccion' && (
                <Card title="Archivo corregido" subtitle="El archivo descargado, con tus correcciones" icon={FileSpreadsheet}>
                    <SeleccionArchivo archivo={archivo} onElegir={(f) => f && setArchivo(f)} onQuitar={reiniciar} />
                    <div className="flex justify-end mt-6">
                        <Boton icon={Upload} disabled={!archivo} onClick={prevalidar} className="px-8">Revisar corrección</Boton>
                    </div>
                </Card>
            )}

            {paso === 'validando' && <PasosPrevalidacion modo="CORRECCION" resultado={previo} onTerminar={() => { setResultado(previo); setPaso(previo.ok ? 'exito' : 'error'); }} />}

            {paso === 'error' && resultado && <ResultadoError resultado={resultado} onElegirOtro={reiniciar} />}

            {(paso === 'exito' || paso === 'enviando') && resultado && (
                <ResumenExito resultado={resultado} correccion>
                    <label className="flex items-center gap-3 cursor-pointer">
                        <input type="checkbox" checked={confirmado} onChange={(e) => setConfirmado(e.target.checked)} className="w-5 h-5 accent-purple-700" />
                        <span className="text-sm font-medium text-gray-800">Confirmo que quiero aplicar esta corrección.</span>
                    </label>
                    <div className="flex gap-3 justify-end">
                        <Boton variante="secundario" onClick={reiniciar} disabled={paso === 'enviando'}>Cancelar</Boton>
                        <Boton icon={paso === 'enviando' ? Loader2 : Upload} onClick={confirmar} disabled={!confirmado || paso === 'enviando'} className="px-8">
                            {paso === 'enviando' ? 'Enviando…' : 'Aplicar cambios'}
                        </Boton>
                    </div>
                </ResumenExito>
            )}

            <ModalMessage isOpen={Boolean(aviso)} message={aviso} type="error" textBtn1="Aceptar" btn1={() => setAviso(null)} onClose={() => setAviso(null)} />
        </PantallaCarga>
    );
};

export default CargaCorreccion;
