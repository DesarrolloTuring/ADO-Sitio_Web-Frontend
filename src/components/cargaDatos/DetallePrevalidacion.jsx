/* eslint-disable react/prop-types */
// Detalle plegable de la prevalidación: pestañas del archivo, registros y periodos por pestaña y vista previa.
import { useState } from 'react';
import { FileStack, ChevronDown, ChevronUp, Check, Info } from 'lucide-react';
import { formatNumero, textoPeriodos } from './formato';

const ESTADO_PESTANA = {
    LEIDA: { clase: 'bg-green-50 text-green-800 border border-green-200 font-semibold', sufijo: '' },
    NO_ELEGIDA: { clase: 'bg-amber-50 text-amber-800 border border-amber-200', sufijo: ' · no elegida' },
    IGNORADA: { clase: 'bg-gray-100 text-gray-400', sufijo: '' },
};

/** Como viene en el archivo: los enteros tal cual (un año no lleva separador de miles) y los decimales con 2 cifras. */
const valorCelda = (v) => (typeof v === 'number' && !Number.isInteger(v) ? formatNumero(v, 2) : String(v ?? ''));

const VistaPrevia = ({ hojas }) => {
    const conMuestra = hojas.filter((h) => h.muestra?.length);
    const [indice, setIndice] = useState(0);
    if (!conMuestra.length) return null;
    const hoja = conMuestra[indice] || conMuestra[0];
    const columnas = Object.keys(hoja.muestra[0]);
    return (
        <div>
            <div className="text-sm font-semibold text-gray-900 mb-2">Vista previa</div>
            {conMuestra.length > 1 && (
                <div className="flex gap-1 border-b border-gray-200 mb-3">
                    {conMuestra.map((h, i) => (
                        <button key={h.nombre} type="button" onClick={() => setIndice(i)}
                            className={`px-3 py-2 text-sm font-semibold border-b-2 -mb-px ${i === indice ? 'border-purple-700 text-purple-700' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
                            {h.pestana || h.nombre}
                        </button>
                    ))}
                </div>
            )}
            <div className="overflow-auto border border-gray-200 rounded-lg">
                <table className="tabla-compacta">
                    <thead><tr>{columnas.map((c) => <th key={c}>{c}</th>)}</tr></thead>
                    <tbody>
                        {hoja.muestra.map((fila, i) => (
                            <tr key={i}>{columnas.map((c) => <td key={c} className={`whitespace-nowrap ${typeof fila[c] === 'number' ? 'text-right tabular-nums' : ''}`}>{valorCelda(fila[c])}</td>)}</tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <div className="text-xs text-gray-400 mt-1">Primeras filas del periodo más reciente del archivo.</div>
        </div>
    );
};

const DetallePrevalidacion = ({ resultado }) => {
    const [abierto, setAbierto] = useState(false);
    const ignoradas = resultado.hojas.filter((h) => h.columnasIgnoradas?.length);
    return (
        <div className="border border-gray-200 rounded-xl">
            <button type="button" onClick={() => setAbierto(!abierto)} className="w-full flex items-center justify-between px-5 py-3 text-sm font-semibold text-purple-700 hover:bg-gray-50 rounded-xl">
                <span className="flex items-center gap-2"><FileStack className="w-4 h-4" /> Ver detalle</span>
                {abierto ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
            {abierto && (
                <div className="px-5 pb-5 space-y-5 border-t border-gray-100 pt-4">
                    {resultado.pestanas?.length > 0 && (
                        <div>
                            <div className="text-sm font-semibold text-gray-900 mb-2">Pestañas del archivo</div>
                            <div className="flex items-center gap-1.5 flex-wrap">
                                {resultado.pestanas.map((p) => (
                                    <span key={p.nombre} className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs ${ESTADO_PESTANA[p.estado]?.clase || ''}`}>
                                        {p.estado === 'LEIDA' && <Check className="w-3 h-3" />}{p.nombre}{ESTADO_PESTANA[p.estado]?.sufijo}
                                    </span>
                                ))}
                            </div>
                        </div>
                    )}
                    <div className="overflow-auto border border-gray-200 rounded-lg">
                        <table className="tabla-compacta">
                            <thead><tr><th>Pestaña</th><th>Columnas leídas</th><th className="text-right">Registros</th><th>Periodos</th><th>Columnas ignoradas</th></tr></thead>
                            <tbody>
                                {resultado.hojas.map((h) => (
                                    <tr key={h.nombre}>
                                        <td className="font-semibold whitespace-nowrap">{h.pestana || h.nombre}</td>
                                        <td className="whitespace-nowrap">{h.columnasEncontradas} de {h.columnasEsperadas}</td>
                                        <td className="text-right tabular-nums font-semibold text-purple-700">{formatNumero(h.registros)}</td>
                                        <td className="whitespace-nowrap">{textoPeriodos(h.periodos)}</td>
                                        <td>{h.columnasIgnoradas?.length ? h.columnasIgnoradas.join(', ') : '—'}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    {ignoradas.length > 0 && (
                        <div className="flex items-start gap-2 rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-900">
                            <Info className="w-4 h-4 text-blue-600 mt-0.5 shrink-0" />
                            <span>Se ignoraron columnas adicionales: <strong>{ignoradas.map((h) => `${h.columnasIgnoradas.join(', ')} (${h.pestana || h.nombre})`).join('; ')}</strong>.</span>
                        </div>
                    )}
                    <VistaPrevia hojas={resultado.hojas} />
                </div>
            )}
        </div>
    );
};

export default DetallePrevalidacion;
