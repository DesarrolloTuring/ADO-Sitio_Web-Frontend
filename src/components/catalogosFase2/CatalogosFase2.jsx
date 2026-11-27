/* eslint-disable react/prop-types */
// Administrador de catálogos · Fase 2. Se integra junto a la fase 1 sin modificarla. Usa src/api/catalogosFase2.jsx.
import { useCallback, useEffect, useMemo, useState } from 'react';
import { FiChevronDown, FiChevronUp, FiDatabase, FiEdit3, FiPlus, FiRotateCcw, FiSearch, FiSlash, FiX } from 'react-icons/fi';
import ModalMessage from '../modalMessage';
import SelectorFase from './SelectorFase';
import {
    actualizarValor, crearValor, dejarInactivo, listarValores, obtenerContexto, reactivarValor,
} from '../../api/catalogosFase2';
import { useAuth } from '../../context/AuthContext';

const COLUMNAS = [
    { key: 'orden', label: 'Orden', numerica: true },
    { key: 'db', label: 'Nombre en base de datos' },
    { key: 'reporte', label: 'Nombre en reporte' },
    { key: 'tablero', label: 'Nombre en tablero' },
    { key: 'activo', label: 'Estatus' },
];
const VACIO = { db: '', reporte: '', tablero: '', orden: '' };
const textoEstatus = (a) => (a ? 'Activo' : 'Inactivo');

const Selector = ({ etiqueta, valor, onChange, children, placeholder, conIcono = true, ancho = 'flex-1' }) => (
    <div className={ancho}>
        <label className="block text-sm font-medium text-gray-700 mb-2">{etiqueta}</label>
        <div className="relative">
            <select
                value={valor}
                onChange={(e) => onChange(e.target.value)}
                className="w-full px-4 h-12 pl-10 pr-10 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors duration-200 appearance-none cursor-pointer"
            >
                {placeholder && <option value="">{placeholder}</option>}
                {children}
            </select>
            {conIcono ? <FiDatabase className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" /> : <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />}
            <FiChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
        </div>
    </div>
);

const CatalogosFase2 = ({ fase, onCambiarFase }) => {
    const { user } = useAuth();
    const puede = (permiso) => Boolean(user?.permisos?.includes(permiso));
    const puedeAgregar = puede('Agregar_CatalogosFase2');
    const puedeEditar = puede('Editar_CatalogosFase2');

    const [contexto, setContexto] = useState(null); // { grupos: [{ id, nombre, modelos: [{ clave, nombre }] }], dimensiones }
    const [grupoId, setGrupoId] = useState('');
    const [modelo, setModelo] = useState(''); // la clave del modelo: identifica el catálogo
    const [dimension, setDimension] = useState('');
    const [valores, setValores] = useState([]);
    const [cargando, setCargando] = useState(false);
    const [columnaBusqueda, setColumnaBusqueda] = useState('');
    const [texto, setTexto] = useState('');
    const [orden, setOrden] = useState({ key: 'orden', dir: 'asc' });
    const [form, setForm] = useState(null);
    const [errorForm, setErrorForm] = useState('');
    const [guardando, setGuardando] = useState(false);
    const [aviso, setAviso] = useState(null);

    const grupos = contexto?.grupos || [];
    const dimensiones = contexto?.dimensiones || [];
    const grupo = grupos.find((g) => String(g.id) === String(grupoId));
    const modelos = grupo?.modelos || [];
    const nombreModelo = modelos.find((m) => m.clave === modelo)?.nombre || '';

    // Los grupos, modelos y dimensiones salen del backend (según los grupos del usuario).
    useEffect(() => {
        let activo = true;
        obtenerContexto()
            .then((c) => {
                if (!activo) return;
                setContexto(c);
                setGrupoId(String(c.grupos[0]?.id ?? ''));
                setModelo(c.grupos[0]?.modelos[0]?.clave || '');
                setDimension(c.dimensiones[0] || '');
            })
            .catch((e) => { if (activo) { setContexto({ grupos: [], dimensiones: [] }); setAviso({ type: 'error', message: e.message }); } });
        return () => { activo = false; };
    }, []);

    const cambiarGrupo = (id) => {
        setGrupoId(id);
        setModelo(grupos.find((g) => String(g.id) === id)?.modelos[0]?.clave || '');
        setTexto('');
    };

    const cargar = useCallback(async () => {
        if (!modelo || !dimension) { setValores([]); return; }
        setCargando(true);
        try {
            setValores(await listarValores(modelo, dimension));
        } catch (e) {
            setValores([]);
            setAviso({ type: 'error', message: e.message });
        } finally {
            setCargando(false);
        }
    }, [modelo, dimension]);
    useEffect(() => { cargar(); }, [cargar]);

    const visibles = useMemo(() => {
        const t = texto.trim().toLowerCase();
        let filas = valores.filter((f) => {
            if (!t) return true;
            const columnas = columnaBusqueda ? [columnaBusqueda] : COLUMNAS.map((c) => c.key);
            return columnas.some((k) => String(k === 'activo' ? textoEstatus(f.activo) : f[k]).toLowerCase().includes(t));
        });
        if (orden.key) {
            const numerica = COLUMNAS.find((c) => c.key === orden.key)?.numerica;
            filas = [...filas].sort((a, b) => {
                if (numerica) return (Number(a[orden.key]) - Number(b[orden.key])) * (orden.dir === 'asc' ? 1 : -1);
                const x = String(a[orden.key]).toLowerCase();
                const y = String(b[orden.key]).toLowerCase();
                return (x < y ? -1 : x > y ? 1 : 0) * (orden.dir === 'asc' ? 1 : -1);
            });
        }
        return filas;
    }, [valores, texto, columnaBusqueda, orden]);

    const alternarOrden = (key) => setOrden((o) => (o.key === key ? { key, dir: o.dir === 'asc' ? 'desc' : 'asc' } : { key, dir: 'asc' }));

    const abrirForm = (fila) => { setErrorForm(''); setForm(fila ? { ...fila } : { ...VACIO }); };
    const guardar = async () => {
        setGuardando(true);
        try {
            if (form.id) await actualizarValor(modelo, dimension, form.id, form);
            else await crearValor(modelo, dimension, form);
        } catch (e) {
            setErrorForm(e.message);
            return;
        } finally {
            setGuardando(false);
        }
        setForm(null);
        setAviso({ type: 'success', message: form.id ? 'El valor se actualizó correctamente.' : 'El valor se agregó correctamente.' });
        cargar();
    };

    // Baja lógica: el valor queda inactivo y se conserva su historial.
    const pedirInactivar = (fila) => setAviso({
        type: 'warning',
        title: 'Dejar inactivo',
        message: `¿Deseas dejar inactivo el valor "${fila.tablero}"? El registro no se elimina: quedará inactivo y se conservará su historial.`,
        textBtn1: 'Dejar inactivo',
        textBtn2: 'Cancelar',
        btn1: async () => {
            try {
                await dejarInactivo(modelo, dimension, fila.id);
                setAviso({ type: 'success', message: 'El valor quedó inactivo.' });
                cargar();
            } catch (e) {
                setAviso({ type: 'error', message: e.message });
            }
        },
        btn2: () => setAviso(null),
    });

    const reactivar = async (fila) => {
        try {
            await reactivarValor(modelo, dimension, fila.id);
            setAviso({ type: 'success', message: 'El valor se reactivó correctamente.' });
            cargar();
        } catch (e) {
            setAviso({ type: 'error', message: e.message });
        }
    };

    const campo = (etiqueta, llave, placeholder) => (
        <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{etiqueta}</label>
            <input
                type="text"
                maxLength={100}
                value={form[llave]}
                onChange={(e) => setForm({ ...form, [llave]: e.target.value })}
                placeholder={placeholder}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            />
        </div>
    );

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-all duration-200">
            <div className="flex items-center gap-3 mb-4 pb-3 border-b border-gray-100">
                <FiDatabase className="w-5 h-5 text-indigo-600" />
                <div>
                    <h3 className="text-lg font-semibold text-gray-900">Búsqueda y Gestión de Catálogos: {[grupo?.nombre, nombreModelo, dimension].filter(Boolean).join(' · ')}</h3>
                    <p className="text-sm text-gray-500">Configure los parámetros y administre los registros del catálogo seleccionado</p>
                </div>
            </div>

            <SelectorFase fase={fase} onCambiar={onCambiarFase} />

            <div className="flex gap-4 mb-6 items-end">
                <Selector etiqueta="Grupo" valor={grupoId} onChange={cambiarGrupo} ancho="flex-[1.4]">
                    {grupos.length === 0 && <option value="">{contexto ? 'Sin grupos' : 'Cargando...'}</option>}
                    {grupos.map((g) => <option key={g.id} value={g.id}>{g.nombre}</option>)}
                </Selector>
                <Selector etiqueta="Modelo" valor={modelo} onChange={(m) => { setModelo(m); setTexto(''); }}>
                    {modelos.length === 0 && <option value="">Sin modelos</option>}
                    {modelos.map((m) => <option key={m.clave} value={m.clave}>{m.nombre}</option>)}
                </Selector>
                <Selector etiqueta="Dimensión" valor={dimension} onChange={(d) => { setDimension(d); setTexto(''); }}>
                    {dimensiones.map((d) => <option key={d} value={d}>{d}</option>)}
                </Selector>
                <Selector etiqueta="Buscar por columna" valor={columnaBusqueda} onChange={setColumnaBusqueda} placeholder="Todas" conIcono={false} ancho="flex-[0.8]">
                    {COLUMNAS.map((c) => <option key={c.key} value={c.key}>{c.label}</option>)}
                </Selector>
                <div className="flex-[0.8]">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Buscar registros</label>
                    <div className="relative">
                        <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                            type="text"
                            value={texto}
                            onChange={(e) => setTexto(e.target.value)}
                            placeholder="Buscar registros..."
                            autoComplete="off"
                            className="w-full pl-10 pr-4 h-12 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors duration-200"
                        />
                    </div>
                </div>
                {puedeAgregar && <div className="shrink-0">
                    <button onClick={() => abrirForm(null)} disabled={!modelo} className="px-4 py-3 bg-purple-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white font-semibold rounded-lg hover:bg-purple-800 focus:outline-none focus:ring-2 focus:ring-purple-600 transition-colors duration-200">
                        <FiPlus className="inline w-4 h-4 mr-2 -mt-0.5" />Agregar valor
                    </button>
                </div>}
            </div>

            <div className="overflow-hidden border border-gray-200 rounded-lg">
                <div className="overflow-x-auto max-h-96">
                    <table className="w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50 sticky top-0">
                            <tr>
                                {COLUMNAS.map((c) => (
                                    <th key={c.key} className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider relative">
                                        <button type="button" onClick={() => alternarOrden(c.key)} className="flex items-center gap-1 hover:text-gray-700">
                                            <span>{c.label}</span>
                                            <span className="flex flex-col">
                                                <FiChevronUp className={`w-3 h-3 ${orden.key === c.key && orden.dir === 'asc' ? 'text-gray-700' : 'text-gray-300'}`} />
                                                <FiChevronDown className={`w-3 h-3 -mt-1 ${orden.key === c.key && orden.dir === 'desc' ? 'text-gray-700' : 'text-gray-300'}`} />
                                            </span>
                                        </button>
                                    </th>
                                ))}
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {cargando && (
                                <tr><td colSpan={COLUMNAS.length + 1} className="px-6 py-8 text-center">
                                    <div className="flex items-center justify-center"><div className="animate-spin rounded-full h-6 w-6 border-b-2 border-purple-600" /><span className="ml-2 text-gray-500">Cargando...</span></div>
                                </td></tr>
                            )}
                            {!cargando && visibles.length === 0 && (
                                <tr><td colSpan={COLUMNAS.length + 1} className="px-6 py-8 text-center text-gray-500">
                                    {texto.trim() ? `No se encontraron registros que coincidan con "${texto}"` : 'No hay registros disponibles'}
                                </td></tr>
                            )}
                            {!cargando && visibles.map((f) => (
                                <tr key={f.id} className={`transition-colors duration-200 ${f.activo ? 'hover:bg-gray-50' : 'hover:bg-red-50 bg-red-25 opacity-70'}`}>
                                    {COLUMNAS.map((c) => (
                                        <td key={c.key} className={`px-6 py-4 whitespace-nowrap text-sm ${f.activo ? 'text-gray-900' : 'text-gray-500'}`}>
                                            {c.key === 'activo' ? (
                                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${f.activo ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>{textoEstatus(f.activo)}</span>
                                            ) : f[c.key]}
                                        </td>
                                    ))}
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                        {puedeEditar && <div className="flex items-center gap-2">
                                            <button onClick={() => abrirForm(f)} className="text-indigo-600 hover:text-indigo-900 p-1 hover:bg-indigo-100 rounded transition-colors duration-200" title="Editar"><FiEdit3 className="w-4 h-4" /></button>
                                            {f.activo ? (
                                                <button onClick={() => pedirInactivar(f)} className="text-amber-600 hover:text-amber-800 p-1 hover:bg-amber-100 rounded transition-colors duration-200" title="Dejar inactivo"><FiSlash className="w-4 h-4" /></button>
                                            ) : (
                                                <button onClick={() => reactivar(f)} className="text-green-600 hover:text-green-900 p-1 hover:bg-green-100 rounded transition-colors duration-200" title="Reactivar"><FiRotateCcw className="w-4 h-4" /></button>
                                            )}
                                        </div>}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {form && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center modal-backdrop" style={{ backdropFilter: 'blur(4px)', zIndex: 10001 }} onClick={() => setForm(null)}>
                    <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full mx-4 p-6 max-h-[90vh] overflow-hidden flex flex-col" style={{ zIndex: 10002 }} onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-semibold text-gray-900">{form.id ? 'Editar valor' : 'Agregar valor'} - {grupo?.nombre} · {nombreModelo} · {dimension}</h3>
                            <button onClick={() => setForm(null)} className="p-1 hover:bg-gray-100 rounded-md transition-colors duration-200"><FiX className="w-5 h-5 text-gray-500" /></button>
                        </div>
                        <div className="flex-1 overflow-y-auto">
                            <div className="space-y-4 pr-2">
                                {campo('Nombre en base de datos', 'db', 'Ingrese nombre en base de datos')}
                                {campo('Nombre en reporte', 'reporte', 'Ingrese nombre en reporte')}
                                {campo('Nombre en tablero', 'tablero', 'Ingrese nombre en tablero')}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Orden en el tablero</label>
                                    <input
                                        type="number"
                                        min={1}
                                        step={1}
                                        value={form.orden}
                                        onChange={(e) => setForm({ ...form, orden: e.target.value })}
                                        placeholder="Ej. 8"
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                                    />
                                </div>
                                {errorForm && <div className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">{errorForm}</div>}
                            </div>
                        </div>
                        <div className="flex gap-3 mt-6 pt-4 border-t border-gray-200">
                            <button onClick={guardar} disabled={guardando} className="flex-1 px-4 py-2 bg-purple-700 text-white rounded-lg hover:bg-purple-800 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors duration-200">{form.id ? 'Actualizar' : 'Agregar'}</button>
                            <button onClick={() => setForm(null)} className="flex-1 px-4 py-2 text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300 transition-colors duration-200">Cancelar</button>
                        </div>
                    </div>
                </div>
            )}

            <ModalMessage
                isOpen={Boolean(aviso)}
                onClose={() => setAviso(null)}
                message={aviso?.message || ''}
                title={aviso?.title}
                type={aviso?.type || 'info'}
                textBtn1={aviso?.textBtn1 || 'Aceptar'}
                textBtn2={aviso?.textBtn2}
                btn1={aviso?.btn1 || (() => setAviso(null))}
                btn2={aviso?.btn2}
                allowBackgroundClose
            />
        </div>
    );
};

export default CatalogosFase2;
