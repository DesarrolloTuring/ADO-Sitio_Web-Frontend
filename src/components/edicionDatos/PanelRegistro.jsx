/* eslint-disable react/prop-types */
// Panel lateral para corregir UN registro: ID de solo lectura, columnas editables y "Dar de baja".
// Los valores nuevos se revisan con las mismas reglas de la carga antes de quedar pendientes.
import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Lock, Trash2, Undo2, Save, Loader2, AlertTriangle } from 'lucide-react';
import { Boton } from '../cargaDatos/ui';
import { mostrarValor } from './formato';

const claseCampo = 'w-full h-10 px-3 bg-white border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 disabled:bg-gray-50 disabled:text-gray-500';

const Campo = ({ columna, valor, onChange, disabled, cambiado }) => {
    const lista = columna.opciones ? `lista-${columna.nombre}` : undefined;
    return (
        <>
            <input
                type="text"
                list={lista}
                inputMode={columna.tipo === 'NUMERO' || columna.tipo === 'ENTERO' ? 'decimal' : undefined}
                value={valor ?? ''}
                onChange={(e) => onChange(e.target.value)}
                disabled={disabled}
                className={`${claseCampo} ${columna.tipo === 'NUMERO' ? 'text-right tabular-nums' : ''} ${cambiado ? 'border-amber-400 ring-1 ring-amber-200' : ''}`}
            />
            {columna.opciones && <datalist id={lista}>{columna.opciones.map((o) => <option key={o} value={o} />)}</datalist>}
        </>
    );
};

const PanelRegistro = ({ abierto, onCerrar, hoja, registro, cambios, enBaja, puedeCambiar, limite, onGuardar, onBaja, onQuitarBaja, onDeshacer }) => {
    const [borrador, setBorrador] = useState({});
    const [errores, setErrores] = useState([]);
    const [guardando, setGuardando] = useState(false);
    const editables = hoja ? hoja.columnas.filter((c) => c.editable) : [];

    useEffect(() => {
        if (abierto && registro) {
            setBorrador(Object.fromEntries(editables.map((c) => [c.nombre, cambios?.[c.nombre] ?? registro.valores[c.nombre]])));
            setErrores([]);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [abierto, registro?.id]);

    const modificado = Object.keys(cambios || {}).length > 0;
    const diferencias = registro ? Object.fromEntries(editables
        .filter((c) => String(borrador[c.nombre] ?? '') !== String(registro.valores[c.nombre] ?? ''))
        .map((c) => [c.nombre, borrador[c.nombre] ?? ''])) : {};
    const actual = registro ? editables.some((c) => String(borrador[c.nombre] ?? '') !== String(cambios?.[c.nombre] ?? registro.valores[c.nombre] ?? '')) : false;

    const guardar = async () => {
        setGuardando(true);
        try {
            setErrores(await onGuardar(diferencias));
        } finally {
            setGuardando(false);
        }
    };

    return (
        <AnimatePresence>
            {abierto && registro && (
                <div className="fixed inset-0 z-[10001] flex justify-end" style={{ backgroundColor: 'rgba(0,0,0,0.35)' }} onClick={(e) => e.target === e.currentTarget && onCerrar()}>
                    <motion.aside
                        initial={{ x: 480 }}
                        animate={{ x: 0 }}
                        exit={{ x: 480 }}
                        transition={{ type: 'tween', duration: 0.2 }}
                        className="w-full max-w-[460px] h-full bg-white shadow-2xl flex flex-col"
                    >
                        <div className="flex items-start justify-between gap-3 px-6 py-5 border-b border-gray-200">
                            <div>
                                <div className="text-xs font-semibold uppercase tracking-wide text-gray-500">Registro</div>
                                <div className="flex items-center gap-2 mt-1">
                                    <Lock className="w-4 h-4 text-gray-400" />
                                    <span className="font-mono text-lg font-semibold text-gray-900">{registro.id}</span>
                                </div>
                                <div className="text-xs text-gray-500 mt-1">El ID es de solo lectura.</div>
                            </div>
                            <button type="button" onClick={onCerrar} className="p-1 rounded-md hover:bg-gray-100"><X className="w-5 h-5 text-gray-500" /></button>
                        </div>

                        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
                            {enBaja && (
                                <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">Marcado para baja: al aplicar quedará inactivo.</div>
                            )}
                            {!puedeCambiar && (
                                <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
                                    Llegaste al límite de {limite} registros por operación. Aplica o descarta los cambios para corregir otro registro.
                                </div>
                            )}
                            {errores.length > 0 && (
                                <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-3 text-sm text-red-800 space-y-1">
                                    <div className="flex items-center gap-2 font-semibold"><AlertTriangle className="w-4 h-4" /> El cambio no se aplicó</div>
                                    {errores.map((e, i) => <div key={i}><span className="font-semibold">{e.columna}:</span> {e.detalle}</div>)}
                                </div>
                            )}
                            {hoja.columnas.map((c) => {
                                const cambiado = cambios && c.nombre in cambios;
                                return (
                                    <div key={c.nombre}>
                                        <div className="flex items-center justify-between">
                                            <span className={`text-sm font-medium ${c.editable ? 'text-gray-900' : 'text-gray-500'}`}>{c.nombre}</span>
                                            {c.editable ? <span className="text-[11px] font-semibold text-purple-700">editable</span> : <Lock className="w-3 h-3 text-gray-300" />}
                                        </div>
                                        {c.editable ? (
                                            <div className="mt-1">
                                                <Campo columna={c} valor={borrador[c.nombre]} onChange={(v) => setBorrador((b) => ({ ...b, [c.nombre]: v }))} disabled={enBaja || !puedeCambiar} cambiado={cambiado} />
                                                {cambiado && <div className="text-[11px] text-amber-700 mt-1">Valor anterior: {mostrarValor(c, registro.valores[c.nombre]) || 'vacía'}</div>}
                                            </div>
                                        ) : (
                                            <div className="mt-1 px-3 py-2 rounded-lg bg-gray-50 text-sm text-gray-700">{mostrarValor(c, registro.valores[c.nombre]) || <span className="text-gray-300 italic">vacía</span>}</div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>

                        <div className="px-6 py-4 border-t border-gray-200 bg-gray-50 flex items-center justify-between gap-2 flex-wrap">
                            <div className="flex gap-2">
                                {!enBaja && onBaja && <Boton variante="secundario" icon={Trash2} className="!text-red-700 !border-red-200 hover:!bg-red-50" disabled={!puedeCambiar} onClick={onBaja}>Dar de baja</Boton>}
                                {enBaja && <Boton variante="secundario" icon={Undo2} onClick={onQuitarBaja}>Quitar baja</Boton>}
                                {modificado && !enBaja && <Boton variante="secundario" icon={Undo2} onClick={onDeshacer}>Deshacer</Boton>}
                            </div>
                            <div className="flex gap-2">
                                <Boton variante="secundario" onClick={onCerrar}>Cerrar</Boton>
                                <Boton icon={guardando ? Loader2 : Save} disabled={!actual || enBaja || !puedeCambiar || guardando || Object.keys(diferencias).length === 0} onClick={guardar}>Guardar cambio</Boton>
                            </div>
                        </div>
                    </motion.aside>
                </div>
            )}
        </AnimatePresence>
    );
};

export default PanelRegistro;
