/* eslint-disable react/prop-types */
// Estructura esperada de un layout: pestañas que se leen, columnas, tipo de dato, catálogo y ejemplo.
import { useState } from 'react';
import { Info, List } from 'lucide-react';
import { TIPOS_DATO, letraColumna } from './formato';

const UNIDAD_PERIODO = { MENSUAL: 'mes', TRIMESTRAL: 'trimestre', ANUAL: 'año' };

const TablaEstructura = ({ layout }) => {
    const [indice, setIndice] = useState(0);
    const hoja = layout.hojas[indice] || layout.hojas[0];
    const variasHojas = layout.hojas.length > 1;
    const pestanas = layout.hojas.map((h) => h.pestana).filter(Boolean);

    return (
        <div className="space-y-3">
            <div className="rounded-lg bg-gray-50 px-3 py-2.5 text-xs text-gray-600 space-y-1.5">
                <div className="flex items-start gap-1.5">
                    <Info className="w-3.5 h-3.5 mt-0.5 shrink-0 text-indigo-600" />
                    <span>
                        {pestanas.length
                            ? <>Se {pestanas.length === 1 ? 'lee la pestaña' : 'leen las pestañas'} <strong className="text-gray-800">{pestanas.join(' y ')}</strong>. El nombre se busca sin distinguir mayúsculas; las demás pestañas se ignoran.</>
                            : <>Se lee la <strong className="text-gray-800">primera pestaña</strong> del archivo.</>}
                    </span>
                </div>
                <div className="pl-5">
                    {layout.columnasExtra === 'RECHAZAR'
                        ? <>Solo se permite información en las columnas <strong className="text-gray-800">A a {letraColumna(hoja.columnas.length - 1)}</strong>{hoja.ignorarDespues > 0 && <>; la columna {letraColumna(hoja.columnas.length)} se ignora</>}. Si hay datos en otras columnas, el archivo se rechaza.</>
                        : 'Solo se leen las columnas del layout; lo que esté a la derecha se ignora.'}
                </div>
                {layout.unPeriodoPorArchivo && <div className="pl-5">Un archivo por {UNIDAD_PERIODO[layout.periodicidad] || 'periodo'}: si trae más de uno, se rechaza.</div>}
            </div>

            {variasHojas && (
                <div className="flex gap-1 border-b border-gray-200">
                    {layout.hojas.map((h, i) => (
                        <button
                            key={h.nombre}
                            type="button"
                            onClick={() => setIndice(i)}
                            className={`px-3 py-2 text-sm font-semibold border-b-2 -mb-px whitespace-nowrap transition-colors ${i === indice ? 'border-purple-700 text-purple-700' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
                        >
                            {h.pestana || h.nombre}
                        </button>
                    ))}
                </div>
            )}

            <div className="overflow-auto border border-gray-200 rounded-lg max-h-[420px]">
                <table className="tabla-compacta">
                    <thead className="sticky top-0">
                        <tr><th className="w-12">Col.</th><th>Columna</th><th>Tipo de dato</th><th>Ejemplo</th></tr>
                    </thead>
                    <tbody>
                        {hoja.columnas.map((c, i) => (
                            <tr key={c.nombre}>
                                <td className="font-mono text-gray-500">{letraColumna(i)}</td>
                                <td className="font-semibold text-gray-900 whitespace-nowrap">
                                    {c.nombre}{!c.obligatoria && <span className="ml-1 text-xs font-normal text-gray-400">{c.vacioEsCero ? '(vacía = 0)' : '(opcional)'}</span>}
                                </td>
                                <td className="whitespace-nowrap">
                                    <span className="inline-flex items-center gap-1.5">
                                        {TIPOS_DATO[c.tipo] || c.tipo}
                                        {c.catalogo && (
                                            <span className="inline-flex items-center gap-0.5 text-[11px] px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700" title={`Debe existir en el catálogo ${c.catalogo}`}>
                                                <List className="w-3 h-3" /> {c.catalogo}
                                            </span>
                                        )}
                                        {c.formato === 'CLAVE' && (
                                            <span className="text-[11px] px-1.5 py-0.5 rounded bg-gray-100 text-gray-600" title="Mayúsculas, sin espacios ni caracteres especiales; se permiten acentos y Ñ. El espacio va como guion bajo.">
                                                MAYÚSCULAS_SIN_ESPACIOS
                                            </span>
                                        )}
                                    </span>
                                </td>
                                <td className="font-mono text-xs text-gray-600 whitespace-nowrap">{c.ejemplo ?? '—'}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default TablaEstructura;
