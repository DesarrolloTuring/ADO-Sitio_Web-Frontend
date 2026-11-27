/* eslint-disable react/prop-types */
// Módulo de Edición: bajas y cambios puntuales de registros ya cargados.
// Primero se filtra y la tabla muestra pocos registros; cada registro se corrige en un panel lateral (ID de solo lectura,
// columnas editables y "Dar de baja"). Los cambios quedan pendientes, se revisan con las mismas reglas de la carga y
// se aplican primero en QA; después se pasan a Producción desde el historial de cargas.
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
    ArrowLeft, ArrowRight, CheckCircle2, ClipboardCheck, Eye, FilePenLine, FilterX, History, Info, Layers, Loader2, Lock, Pencil, Search, Send, Table2, Trash2, Undo2, ChevronRight,
} from 'lucide-react';
import PantallaCarga, { RUTA_CARGA } from '../../components/cargaDatos/PantallaCarga';
import PanelRegistro from '../../components/edicionDatos/PanelRegistro';
import { mostrarValor } from '../../components/edicionDatos/formato';
import { TablaErrores } from '../../components/cargaDatos/ResultadoPrevalidacion';
import { Boton, Chip, Encabezado, ErrorCarga } from '../../components/cargaDatos/ui';
import { formatNumero, textoError } from '../../components/cargaDatos/formato';
import { Card } from '../../components/Card';
import LoadingSpinner from '../../components/loading';
import ModalMessage from '../../components/modalMessage';
import { aplicarEdicion, consultarRegistros, obtenerEdicion, prevalidarEdicion } from '../../api/edicion';
import { useAuth } from '../../context/AuthContext';

const RUTA_EDICION = '/edicionDatos';
const selectClase = 'w-full h-10 px-3 bg-white border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 disabled:bg-gray-50';
const PENDIENTES_VACIOS = { cambios: {}, bajas: {} };
const llave = (hoja, id) => `${hoja}|${id}`;
const plural = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;

const totalDe = (p) => Object.keys(p.cambios).length + Object.keys(p.bajas).length;
const operacionesDe = (p) => ({
    cambios: Object.values(p.cambios).map(({ hoja, id, valores }) => ({ hoja, id, valores })),
    bajas: Object.values(p.bajas).map(({ hoja, id }) => ({ hoja, id })),
});

const Contador = ({ total, limite }) => (
    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold ${total >= limite ? 'bg-amber-100 text-amber-800' : 'bg-purple-100 text-purple-800'}`}>
        {total} de {limite} cambios
    </span>
);

const AvisoPuntual = ({ onIrHistorial }) => (
    <div className="flex items-center justify-between gap-4 rounded-xl border border-blue-200 bg-blue-50 px-5 py-3 flex-wrap">
        <div className="flex items-start gap-3 text-sm text-blue-900">
            <Info className="w-5 h-5 text-blue-600 shrink-0" />
            <span>Este módulo es para bajas y correcciones puntuales. Para cambiar muchos registros, descarga la carga desde el historial y súbela con Subir corrección.</span>
        </div>
        <Boton variante="secundario" icon={History} onClick={onIrHistorial}>Ir al historial de cargas</Boton>
    </div>
);

// ───────────── Selección de tablero ─────────────
const agruparPorGrupo = (tableros) => [...tableros.reduce((mapa, t) => mapa.set(t.grupo.nombre, [...(mapa.get(t.grupo.nombre) || []), t]), new Map())];

const ElegirTablero = ({ tableros, limite, pend, onElegir }) => agruparPorGrupo(tableros).map(([grupo, lista]) => (
    <section key={grupo} className="space-y-3">
        <div className="flex items-center gap-3 flex-wrap">
            <h2 className="text-lg font-bold text-gray-900">{grupo}</h2>
            <span className="text-xs text-gray-500">{lista.length} {lista.length === 1 ? 'tablero' : 'tableros'}</span>
            <div className="flex-1 border-t border-gray-200" />
        </div>
        <TarjetasTablero tableros={lista} limite={limite} pend={pend} onElegir={onElegir} />
    </section>
));

const TarjetasTablero = ({ tableros, limite, pend, onElegir }) => (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4">
        {tableros.map((t) => {
            const pendientes = totalDe(pend[t.clave] || PENDIENTES_VACIOS);
            return (
                <button key={t.clave} type="button" onClick={() => onElegir(t.clave)}
                    className="text-left rounded-xl p-4 transition-all duration-200 bg-white border border-gray-200 shadow-sm hover:shadow-md hover:border-purple-300">
                    <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2">
                            <Table2 className="w-4 h-4 text-indigo-600" />
                            <span className="font-semibold text-gray-900">{t.tablero.nombre}</span>
                        </div>
                        <ChevronRight className="w-4 h-4 text-gray-400" />
                    </div>
                    <div className="text-xs text-gray-500 mt-2">
                        {t.hojas.length > 1 ? `Bloques: ${t.hojas.map((h) => h.nombre).join(' y ')}` : '1 bloque'}
                    </div>
                    <div className="flex gap-1.5 mt-3 flex-wrap min-h-[22px]">
                        {t.procesoActivo && <Chip color="morado"><Lock className="w-3 h-3" /> En proceso</Chip>}
                        {!t.procesoActivo && t.pendienteProduccion && <Chip color="indigo">Pendiente de Producción</Chip>}
                        {pendientes > 0 && <Chip color="morado">{pendientes} de {limite} cambios pendientes</Chip>}
                    </div>
                </button>
            );
        })}
    </div>
);

// ───────────── Pantalla ─────────────
const EdicionRegistros = () => {
    const { clave } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    // Dar de baja pide su propio permiso.
    const puedeBaja = Boolean(user?.permisos?.includes('Dar_Baja_Datos'));
    const [datos, setDatos] = useState(null);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState(null);
    const [aviso, setAviso] = useState(null);
    const [paso, setPaso] = useState('editar');
    const [hojaIndice, setHojaIndice] = useState(0);
    const [filtros, setFiltros] = useState({ periodo: '', texto: '' });
    const [aplicados, setAplicados] = useState(null);
    const [resultado, setResultado] = useState(null);
    const [buscando, setBuscando] = useState(false);
    const [seleccion, setSeleccion] = useState(null);
    const [marcados, setMarcados] = useState([]);
    const [pend, setPend] = useState({});
    const [revisando, setRevisando] = useState(false);
    const [erroresRevision, setErroresRevision] = useState(null);
    const [confirmado, setConfirmado] = useState(false);
    const [aplicando, setAplicando] = useState(false);

    const cargar = useCallback(async (silencioso = false) => {
        if (!silencioso) setCargando(true);
        try {
            setDatos(await obtenerEdicion());
            setError(null);
        } catch (e) {
            setError(textoError(e));
        } finally {
            setCargando(false);
        }
    }, []);
    useEffect(() => { cargar(); }, [cargar]);

    const tablero = datos?.tableros.find((t) => t.clave === clave) || null;
    const limite = datos?.limite || 50;
    const bloqueado = Boolean(tablero?.procesoActivo);
    useEffect(() => {
        if (!bloqueado) return undefined;
        const t = setInterval(() => cargar(true), 5000);
        return () => clearInterval(t);
    }, [bloqueado, cargar]);

    const hoja = tablero ? tablero.hojas[hojaIndice] || tablero.hojas[0] : null;
    const pendientes = pend[clave] || PENDIENTES_VACIOS;
    const total = totalDe(pendientes);
    const enLimite = total >= limite;
    const editables = useMemo(() => (hoja ? hoja.columnas.filter((c) => c.editable) : []), [hoja]);
    const columnasFiltro = useMemo(() => (hoja ? hoja.columnas.filter((c) => c.opciones).slice(0, 2) : []), [hoja]);

    const reiniciarBusqueda = () => { setFiltros({ periodo: '', texto: '' }); setAplicados(null); setResultado(null); setSeleccion(null); setMarcados([]); };
    useEffect(() => { setHojaIndice(0); setPaso('editar'); setErroresRevision(null); reiniciarBusqueda(); }, [clave]);

    const volver = () => navigate(RUTA_EDICION);
    const irHistorial = () => navigate(`${RUTA_CARGA}/historial${clave ? `?layout=${clave}` : ''}`);

    if (cargando) return <PantallaCarga><LoadingSpinner /></PantallaCarga>;
    if (error) return <PantallaCarga><Encabezado titulo="Edición de datos" /><ErrorCarga mensaje={error} onReintentar={() => cargar()} /></PantallaCarga>;

    if (!clave) {
        return (
            <PantallaCarga>
                <Encabezado titulo="Edición de datos" subtitulo="Bajas y correcciones puntuales sobre registros ya cargados. Los cambios quedan pendientes hasta que los apliques." />
                <AvisoPuntual onIrHistorial={irHistorial} />
                <ElegirTablero tableros={datos.tableros} limite={limite} pend={pend} onElegir={(c) => navigate(`${RUTA_EDICION}/${c}`)} />
            </PantallaCarga>
        );
    }
    if (!tablero) {
        return (
            <PantallaCarga>
                <Encabezado titulo="Edición de datos" />
                <ErrorCarga mensaje="Este tablero no está disponible para tu grupo." />
                <div><Boton variante="secundario" onClick={volver}>Elegir otro tablero</Boton></div>
            </PantallaCarga>
        );
    }

    const hojaDe = (nombre) => tablero.hojas.find((h) => h.nombre === nombre);
    const guardarPend = (nuevo) => setPend((p) => ({ ...p, [clave]: nuevo }));
    const conteoHoja = (nombre) => Object.values(pendientes.cambios).filter((c) => c.hoja === nombre).length + Object.values(pendientes.bajas).filter((b) => b.hoja === nombre).length;

    const buscar = async () => {
        setBuscando(true);
        try {
            const otros = Object.fromEntries(columnasFiltro.map((c) => [c.nombre, filtros[c.nombre] || '']));
            setResultado(await consultarRegistros(clave, hoja.nombre, filtros.periodo, { filtros: otros, texto: filtros.texto }));
            setAplicados({ ...filtros });
            setSeleccion(null);
            setMarcados([]);
        } catch (e) {
            setAviso(textoError(e));
        } finally {
            setBuscando(false);
        }
    };

    const registroSeleccionado = seleccion && resultado ? resultado.registros.find((r) => r.id === seleccion) : null;
    const k = registroSeleccionado ? llave(hoja.nombre, registroSeleccionado.id) : null;
    const yaPendiente = k && (pendientes.cambios[k] || pendientes.bajas[k]);
    const puedeCambiar = !bloqueado && (Boolean(yaPendiente) || !enLimite);

    const guardarCambio = async (valores) => {
        const r = await prevalidarEdicion(clave, { cambios: [{ hoja: hoja.nombre, id: registroSeleccionado.id, valores }], bajas: [] });
        if (!r.ok) return r.errores;
        guardarPend({ ...pendientes, cambios: { ...pendientes.cambios, [k]: { hoja: hoja.nombre, id: registroSeleccionado.id, original: registroSeleccionado.valores, valores } } });
        setSeleccion(null);
        return [];
    };
    const darDeBaja = () => {
        const { [k]: descartado, ...cambios } = pendientes.cambios; // eslint-disable-line no-unused-vars
        guardarPend({ cambios, bajas: { ...pendientes.bajas, [k]: { hoja: hoja.nombre, id: registroSeleccionado.id, original: registroSeleccionado.valores } } });
        setSeleccion(null);
    };
    const quitarBaja = () => {
        const { [k]: descartado, ...bajas } = pendientes.bajas; // eslint-disable-line no-unused-vars
        guardarPend({ ...pendientes, bajas });
        setSeleccion(null);
    };
    const deshacer = () => {
        const { [k]: descartado, ...cambios } = pendientes.cambios; // eslint-disable-line no-unused-vars
        guardarPend({ ...pendientes, cambios });
        setSeleccion(null);
    };
    // Baja de varios registros a la vez: los marcados con la casilla.
    const nuevosPorBaja = (ids) => ids.filter((id) => !pendientes.cambios[llave(hoja.nombre, id)]).length;
    const caben = (ids) => total + nuevosPorBaja(ids) <= limite;
    const alternarMarca = (id) => setMarcados((m) => (m.includes(id) ? m.filter((x) => x !== id) : [...m, id]));
    const darDeBajaMarcados = () => {
        const cambios = { ...pendientes.cambios };
        const bajas = { ...pendientes.bajas };
        marcados.forEach((id) => {
            const kr = llave(hoja.nombre, id);
            const original = resultado.registros.find((r) => r.id === id).valores;
            delete cambios[kr];
            bajas[kr] = { hoja: hoja.nombre, id, original };
        });
        guardarPend({ cambios, bajas });
        setMarcados([]);
    };
    const descartarTodo = () => { guardarPend(PENDIENTES_VACIOS); setSeleccion(null); setErroresRevision(null); };

    const revisar = async () => {
        setRevisando(true);
        setErroresRevision(null);
        try {
            const r = await prevalidarEdicion(clave, operacionesDe(pendientes));
            if (!r.ok) { setErroresRevision(r); return; }
            setConfirmado(false);
            setPaso('revision');
        } catch (e) {
            setAviso(textoError(e));
        } finally {
            setRevisando(false);
        }
    };

    const aplicar = async () => {
        setAplicando(true);
        try {
            const { procesos } = await aplicarEdicion(clave, operacionesDe(pendientes));
            guardarPend(PENDIENTES_VACIOS);
            navigate(procesos.length === 1 ? `${RUTA_CARGA}/seguimiento/${procesos[0].id}` : `${RUTA_CARGA}/historial?layout=${clave}`);
        } catch (e) {
            setAviso(textoError(e));
            setAplicando(false);
        }
    };

    const modal = <ModalMessage isOpen={Boolean(aviso)} message={aviso} type="error" textBtn1="Aceptar" btn1={() => setAviso(null)} onClose={() => setAviso(null)} />;

    // ───────────── Revisión de los cambios ─────────────
    if (paso === 'revision') {
        const filas = [
            ...Object.values(pendientes.cambios).flatMap((c) => {
                const h = hojaDe(c.hoja);
                return Object.entries(c.valores).map(([campo, nuevo]) => {
                    const col = h.columnas.find((x) => x.nombre === campo);
                    return { tipo: 'ACTUALIZACION', hoja: c.hoja, id: c.id, campo, anterior: mostrarValor(col, c.original[campo]) || 'vacía', nuevo: mostrarValor(col, nuevo) || 'vacía' };
                });
            }),
            ...Object.values(pendientes.bajas).map((b) => {
                const h = hojaDe(b.hoja);
                const resumen = h.columnas.filter((c) => c.opciones || c.tipo === 'NUMERO').slice(0, 7).map((c) => mostrarValor(c, b.original[c.nombre]) || '—').join(' · ');
                return { tipo: 'BAJA', hoja: b.hoja, id: b.id, campo: 'Registro completo', anterior: resumen, nuevo: 'Inactivo' };
            }),
        ];
        const estilos = { ACTUALIZACION: 'bg-amber-100 text-amber-800', BAJA: 'bg-red-100 text-red-800' };
        const textos = { ACTUALIZACION: 'Actualización', BAJA: 'Baja' };
        const nBajas = Object.keys(pendientes.bajas).length;
        const nCambios = Object.keys(pendientes.cambios).length;
        return (
            <PantallaCarga>
                <div>
                    <button type="button" onClick={() => setPaso('editar')} className="inline-flex items-center gap-2 text-sm font-semibold text-purple-700 hover:text-purple-900 mb-3">
                        <ArrowLeft className="w-4 h-4" /> Volver a editar
                    </button>
                    <Encabezado titulo="Revisión de cambios" subtitulo={`${tablero.tablero.nombre} · revisa cada cambio antes de aplicarlo`} />
                </div>
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 flex items-center gap-4 flex-wrap">
                    <Contador total={total} limite={limite} />
                    <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-semibold">{plural(nCambios, 'actualización', 'actualizaciones')}</span>
                    <span className="px-2.5 py-1 rounded-full bg-red-100 text-red-800 text-xs font-semibold">{plural(nBajas, 'baja', 'bajas')}</span>
                </div>
                <Card title="Detalle de cambios" subtitle="Cada cambio viaja con el ID del registro y su tipo de operación" icon={ClipboardCheck}>
                    <div className="overflow-auto border border-gray-200 rounded-lg">
                        <table className="tabla-compacta">
                            <thead>
                                <tr><th>Tipo</th>{tablero.hojas.length > 1 && <th>Bloque</th>}<th>ID</th><th>Campo</th><th>Valor anterior</th><th /><th>Valor nuevo</th></tr>
                            </thead>
                            <tbody>
                                {filas.map((f, i) => (
                                    <tr key={i}>
                                        <td><span className={`inline-flex px-2 py-0.5 rounded-full text-[11px] font-semibold ${estilos[f.tipo]}`}>{textos[f.tipo]}</span></td>
                                        {tablero.hojas.length > 1 && <td>{f.hoja}</td>}
                                        <td className="font-mono text-xs whitespace-nowrap">{f.id}</td>
                                        <td className="font-semibold whitespace-nowrap">{f.campo}</td>
                                        <td><span className={`font-mono text-xs ${f.tipo === 'ACTUALIZACION' ? 'text-red-700 bg-red-50 px-1.5 py-0.5 rounded' : 'text-gray-600'}`}>{f.anterior}</span></td>
                                        <td className="w-6"><ArrowRight className="w-3.5 h-3.5 text-gray-400" /></td>
                                        <td><span className={`font-mono text-xs ${f.tipo === 'BAJA' ? 'text-red-700' : 'text-green-800 bg-green-50 px-1.5 py-0.5 rounded'}`}>{f.nuevo}</span></td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </Card>
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 flex items-center justify-between gap-4 flex-wrap">
                    <label className="flex items-center gap-3 cursor-pointer">
                        <input type="checkbox" checked={confirmado} onChange={(e) => setConfirmado(e.target.checked)} className="w-5 h-5 accent-purple-700" />
                        <span className="text-sm text-gray-800 font-medium">Confirmo que revisé los cambios y deseo aplicarlos.</span>
                    </label>
                    <div className="flex gap-2">
                        <Boton variante="secundario" onClick={() => setPaso('editar')} disabled={aplicando}>Volver a editar</Boton>
                        <Boton icon={aplicando ? Loader2 : Send} disabled={!confirmado || aplicando} onClick={aplicar}>{aplicando ? 'Enviando…' : 'Aplicar en QA'}</Boton>
                    </div>
                </div>
                {modal}
            </PantallaCarga>
        );
    }

    // ───────────── Edición ─────────────
    const registros = resultado?.registros || [];
    const elegibles = registros.filter((r) => !pendientes.bajas[llave(hoja.nombre, r.id)]).map((r) => r.id);
    const todosMarcados = elegibles.length > 0 && elegibles.every((id) => marcados.includes(id));
    const alternarTodos = () => setMarcados(todosMarcados ? [] : elegibles);
    const sinPeriodos = tablero.periodos.length === 0;
    return (
        <PantallaCarga>
            <Encabezado titulo="Edición de datos" subtitulo="Bajas y correcciones puntuales sobre registros ya cargados. Los cambios quedan pendientes hasta que los apliques.">
                <Boton variante="secundario" onClick={volver}>Cambiar de tablero</Boton>
            </Encabezado>

            <AvisoPuntual onIrHistorial={irHistorial} />

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 flex items-end gap-6 flex-wrap">
                <div>
                    <div className="text-xs font-semibold uppercase tracking-wide text-gray-500 mb-1.5">Grupo</div>
                    <div className="h-10 px-3 inline-flex items-center rounded-lg bg-gray-50 border border-gray-200 text-sm font-semibold text-gray-800">{tablero.grupo.nombre}</div>
                </div>
                <div className="w-full sm:w-80">
                    <div className="text-xs font-semibold uppercase tracking-wide text-gray-500 mb-1.5">Tablero</div>
                    <select value={tablero.clave} onChange={(e) => navigate(`${RUTA_EDICION}/${e.target.value}`)} className={selectClase}>
                        {datos.tableros.map((t) => <option key={t.clave} value={t.clave}>{t.tablero.nombre}</option>)}
                    </select>
                </div>
                {tablero.hojas.length > 1 && (
                    <div>
                        <div className="text-xs font-semibold uppercase tracking-wide text-gray-500 mb-1.5 flex items-center gap-1"><Layers className="w-3 h-3" /> Bloque</div>
                        <div className="flex gap-1 p-1 bg-gray-100 rounded-lg">
                            {tablero.hojas.map((h, i) => {
                                const n = conteoHoja(h.nombre);
                                return (
                                    <button key={h.nombre} type="button" onClick={() => { setHojaIndice(i); reiniciarBusqueda(); }}
                                        className={`px-4 py-1.5 rounded-md text-sm font-semibold transition-colors ${i === hojaIndice ? 'bg-white text-purple-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
                                        {h.nombre}{n > 0 && <span className="ml-1.5 px-1.5 py-0.5 rounded-full text-[10px] bg-purple-100 text-purple-800">{n}</span>}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                )}
                <div className="text-sm text-gray-500 flex-1 min-w-[260px]">
                    {tablero.hojas.length > 1 && <div>Pestaña de origen: {hoja.pestana}</div>}
                    <div>Campos editables: <span className="font-semibold text-gray-800">{editables.map((c) => c.nombre).join(', ')}</span></div>
                </div>
            </div>

            {bloqueado && (
                <div className="flex items-start justify-between gap-4 rounded-xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-900 flex-wrap">
                    <div className="flex items-start gap-3">
                        <Lock className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                        <div>
                            <div className="font-semibold">Actualización en curso: <span className="font-mono">{tablero.procesoActivo.id}</span></div>
                            <div>Mientras tanto, {tablero.tablero.nombre} no se puede editar. Puedes consultar el avance en el seguimiento.</div>
                        </div>
                    </div>
                    <Boton variante="secundario" icon={Eye} onClick={() => navigate(`${RUTA_CARGA}/seguimiento/${tablero.procesoActivo.id}`)}>Ver seguimiento</Boton>
                </div>
            )}

            <Card title="Buscar registros" subtitle={`${tablero.tablero.nombre}${tablero.hojas.length > 1 ? ` · ${hoja.nombre}` : ''} · primero filtra para encontrar los registros a corregir`} icon={Search}>
                <div className="flex items-end gap-3 flex-wrap">
                    <div className="w-52">
                        <div className="text-xs font-semibold text-gray-500 mb-1">PERIODO<span className="text-red-500"> *</span></div>
                        <select value={filtros.periodo} onChange={(e) => setFiltros((f) => ({ ...f, periodo: e.target.value }))} className={selectClase} disabled={bloqueado || sinPeriodos}>
                            <option value="">Selecciona…</option>
                            {tablero.periodos.map((p) => <option key={p.clave} value={p.clave}>{p.texto}</option>)}
                        </select>
                    </div>
                    {columnasFiltro.map((c) => (
                        <div key={c.nombre} className="w-52">
                            <div className="text-xs font-semibold text-gray-500 mb-1">{c.nombre}</div>
                            <select value={filtros[c.nombre] || ''} onChange={(e) => setFiltros((f) => ({ ...f, [c.nombre]: e.target.value }))} className={selectClase} disabled={bloqueado}>
                                <option value="">Todos</option>
                                {c.opciones.map((o) => <option key={o} value={o}>{o}</option>)}
                            </select>
                        </div>
                    ))}
                    <div className="w-60">
                        <div className="text-xs font-semibold text-gray-500 mb-1">BUSCAR</div>
                        <input value={filtros.texto} onChange={(e) => setFiltros((f) => ({ ...f, texto: e.target.value }))} onKeyDown={(e) => e.key === 'Enter' && filtros.periodo && !bloqueado && buscar()}
                            placeholder="ID o valor del registro" disabled={bloqueado} className={selectClase} />
                    </div>
                    <Boton icon={buscando ? Loader2 : Search} disabled={!filtros.periodo || bloqueado || buscando} onClick={buscar}>Buscar</Boton>
                    <Boton variante="secundario" icon={FilterX} disabled={!aplicados && !filtros.periodo && !filtros.texto} onClick={reiniciarBusqueda}>Limpiar</Boton>
                </div>
                {sinPeriodos
                    ? <div className="text-xs text-gray-500 mt-2">Este tablero todavía no tiene registros cargados.</div>
                    : !filtros.periodo && <div className="text-xs text-gray-500 mt-2">Elige el periodo para buscar.</div>}
            </Card>

            <Card title="Registros" subtitle={aplicados ? `${formatNumero(resultado.total)} ${resultado.total === 1 ? 'registro encontrado' : 'registros encontrados'} · haz clic en un registro para corregirlo o márcalos con la casilla para darlos de baja` : 'Aquí aparecen los registros que encuentres'} icon={FilePenLine}>
                <div className="flex items-center gap-3 flex-wrap mb-4">
                    <Contador total={total} limite={limite} />
                    {enLimite && <span className="text-sm text-amber-700">Llegaste al límite de {limite} registros por operación. Aplica o descarta los cambios para seguir.</span>}
                    {aplicados && marcados.length > 0 && (
                        <div className="flex items-center gap-2 ml-auto flex-wrap">
                            <span className="text-sm font-semibold text-gray-800">{plural(marcados.length, 'registro seleccionado', 'registros seleccionados')}</span>
                            {!caben(marcados) && <span className="text-xs text-amber-700">Excede el límite de {limite} registros por operación</span>}
                            <Boton variante="secundario" onClick={() => setMarcados([])}>Quitar selección</Boton>
                            <Boton icon={Trash2} disabled={bloqueado || !caben(marcados)} onClick={darDeBajaMarcados}>Dar de baja ({marcados.length})</Boton>
                        </div>
                    )}
                </div>
                {!aplicados ? (
                    <div className="rounded-xl border-2 border-dashed border-gray-200 px-6 py-12 text-center">
                        <Search className="w-8 h-8 text-gray-300 mx-auto mb-3" />
                        <div className="font-semibold text-gray-700">Elige el periodo y da clic en «Buscar»</div>
                        <div className="text-sm text-gray-500 mt-1">Para cuidar los datos, solo se muestran los registros que coinciden con tu búsqueda.</div>
                    </div>
                ) : (
                    <div className="space-y-2">
                        <div className={`overflow-auto border border-gray-200 rounded-lg ${bloqueado ? 'opacity-60' : ''}`}>
                            <table className="tabla-compacta">
                                <thead>
                                    <tr>
                                        <th className="w-8">{puedeBaja && <input type="checkbox" aria-label="Seleccionar todos" checked={todosMarcados} disabled={bloqueado || elegibles.length === 0} onChange={alternarTodos} className="w-4 h-4 accent-purple-700" />}</th>
                                        <th className="whitespace-nowrap"><span className="inline-flex items-center gap-1">ID <Lock className="w-3 h-3 text-gray-400" /></span></th>
                                        <th>Estado</th>
                                        {hoja.columnas.map((c) => <th key={c.nombre} className={`${c.tipo === 'NUMERO' ? 'text-right' : ''} ${c.editable ? 'text-purple-800' : ''}`}>{c.nombre}</th>)}
                                        <th />
                                    </tr>
                                </thead>
                                <tbody>
                                    {registros.map((r) => {
                                        const kr = llave(hoja.nombre, r.id);
                                        const cambios = pendientes.cambios[kr]?.valores || {};
                                        const baja = Boolean(pendientes.bajas[kr]);
                                        const modificada = Object.keys(cambios).length > 0;
                                        return (
                                            <tr key={r.id} className={`cursor-pointer ${baja ? 'bg-red-50' : modificada ? 'bg-amber-50' : ''}`} onClick={() => !bloqueado && setSeleccion(r.id)}>
                                                <td onClick={(ev) => ev.stopPropagation()}>
                                                    {puedeBaja && <input type="checkbox" aria-label={`Seleccionar ${r.id}`} checked={marcados.includes(r.id)} disabled={bloqueado || baja} onChange={() => alternarMarca(r.id)} className="w-4 h-4 accent-purple-700" />}
                                                </td>
                                                <td className="font-mono text-xs text-gray-500 whitespace-nowrap">{r.id}</td>
                                                <td>
                                                    {baja && <span className="inline-flex px-2 py-0.5 rounded-full text-[11px] font-semibold bg-red-100 text-red-800">Baja</span>}
                                                    {!baja && modificada && <span className="inline-flex px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-100 text-amber-800">Actualización</span>}
                                                </td>
                                                {hoja.columnas.map((c) => {
                                                    const cambiado = c.nombre in cambios && !baja;
                                                    const v = cambiado ? cambios[c.nombre] : r.valores[c.nombre];
                                                    return (
                                                        <td key={c.nombre} className={`whitespace-nowrap ${c.tipo === 'NUMERO' ? 'text-right tabular-nums' : ''} ${cambiado ? 'text-amber-800 font-semibold' : ''} ${baja ? 'line-through text-gray-500' : ''}`}>
                                                            {mostrarValor(c, v) || <span className="text-gray-300">vacía</span>}
                                                        </td>
                                                    );
                                                })}
                                                <td><Pencil className="w-4 h-4 text-gray-400" /></td>
                                            </tr>
                                        );
                                    })}
                                    {registros.length === 0 && (
                                        <tr><td colSpan={hoja.columnas.length + 4} className="text-center text-gray-500 py-8">No hay registros con estos filtros.</td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                        {resultado.total > registros.length && (
                            <div className="text-sm text-amber-700">Se muestran {formatNumero(registros.length)} de {formatNumero(resultado.total)} registros. Agrega otro filtro para acotar la búsqueda.</div>
                        )}
                    </div>
                )}
            </Card>

            {erroresRevision && (
                <div className="bg-white rounded-xl shadow-sm border border-red-200 overflow-hidden">
                    <div className="px-6 py-4 bg-red-50 border-b border-red-100 text-sm text-red-900">
                        <div className="font-semibold">{erroresRevision.resumen}</div>
                        <div>Corrígelos o quítalos de los cambios pendientes y vuelve a revisar.</div>
                    </div>
                    <div className="p-6"><TablaErrores errores={erroresRevision.errores} /></div>
                </div>
            )}

            <div className="sticky bottom-0 z-20">
                <div className={`flex items-center justify-between gap-4 rounded-xl border px-5 py-3 shadow-lg flex-wrap ${total ? 'bg-white border-purple-200' : 'bg-white/90 border-gray-200'}`}>
                    <div className="flex items-center gap-3 flex-wrap text-sm">
                        <span className="font-semibold text-gray-900">Cambios pendientes</span>
                        <Contador total={total} limite={limite} />
                        {total > 0 && (
                            <>
                                <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-semibold">{plural(Object.keys(pendientes.cambios).length, 'actualización', 'actualizaciones')}</span>
                                <span className="px-2.5 py-1 rounded-full bg-red-100 text-red-800 text-xs font-semibold">{plural(Object.keys(pendientes.bajas).length, 'baja', 'bajas')}</span>
                            </>
                        )}
                    </div>
                    <div className="flex gap-2">
                        <Boton variante="secundario" icon={Undo2} disabled={!total || bloqueado} onClick={descartarTodo}>Descartar cambios</Boton>
                        <Boton icon={revisando ? Loader2 : CheckCircle2} disabled={!total || bloqueado || revisando} onClick={revisar}>Revisar y aplicar{total ? ` (${total})` : ''}</Boton>
                    </div>
                </div>
            </div>

            <PanelRegistro
                abierto={Boolean(registroSeleccionado)}
                onCerrar={() => setSeleccion(null)}
                hoja={hoja}
                registro={registroSeleccionado}
                cambios={k ? pendientes.cambios[k]?.valores : null}
                enBaja={k ? Boolean(pendientes.bajas[k]) : false}
                puedeCambiar={puedeCambiar}
                limite={limite}
                onGuardar={guardarCambio}
                onBaja={puedeBaja ? darDeBaja : undefined}
                onQuitarBaja={quitarBaja}
                onDeshacer={deshacer}
            />
            {modal}
        </PantallaCarga>
    );
};

export default EdicionRegistros;
