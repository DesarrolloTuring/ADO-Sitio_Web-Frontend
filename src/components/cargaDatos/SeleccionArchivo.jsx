/* eslint-disable react/prop-types */
// Selección del archivo (clic o arrastrar) y de las pestañas a cargar.
import { useRef, useState } from 'react';
import { UploadCloud, FileSpreadsheet, X } from 'lucide-react';
import { formatTamano } from './formato';

const SeleccionArchivo = ({ archivo, onElegir, onQuitar, hojas = [], elegidas = [], onCambiarPestanas, deshabilitado }) => {
    const input = useRef(null);
    const [arrastrando, setArrastrando] = useState(false);
    const variasHojas = hojas.length > 1;

    const alternar = (nombre) => {
        const siguientes = elegidas.includes(nombre) ? elegidas.filter((p) => p !== nombre) : [...elegidas, nombre];
        onCambiarPestanas(hojas.map((h) => h.nombre).filter((n) => siguientes.includes(n)));
    };

    return (
        <div className="space-y-5">
            {!archivo ? (
                <div
                    role="button"
                    tabIndex={0}
                    onClick={() => !deshabilitado && input.current?.click()}
                    onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && !deshabilitado && input.current?.click()}
                    onDragOver={(e) => { e.preventDefault(); if (!deshabilitado) setArrastrando(true); }}
                    onDragLeave={() => setArrastrando(false)}
                    onDrop={(e) => { e.preventDefault(); setArrastrando(false); if (!deshabilitado) onElegir(e.dataTransfer.files[0]); }}
                    className={`rounded-xl border-2 border-dashed px-6 py-10 text-center transition-colors ${deshabilitado ? 'cursor-not-allowed opacity-60 border-gray-200' : arrastrando ? 'cursor-pointer border-purple-600 bg-purple-50' : 'cursor-pointer border-gray-300 hover:border-purple-400 hover:bg-gray-50'}`}
                >
                    <div className="mx-auto w-14 h-14 rounded-full bg-purple-50 flex items-center justify-center mb-4">
                        <UploadCloud className="w-7 h-7 text-purple-700" />
                    </div>
                    <div className="font-semibold text-gray-900">Arrastra aquí tu archivo o haz clic para seleccionarlo</div>
                    <div className="text-sm text-gray-500 mt-1">Excel (.xlsx)</div>
                    <input
                        ref={input}
                        type="file"
                        accept=".xlsx"
                        className="hidden"
                        onChange={(e) => { onElegir(e.target.files[0]); e.target.value = ''; }}
                    />
                </div>
            ) : (
                <div className="flex items-center justify-between gap-4 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3">
                    <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-lg bg-green-100 text-green-700 flex items-center justify-center"><FileSpreadsheet className="w-5 h-5" /></div>
                        <div className="min-w-0">
                            <div className="font-semibold text-gray-900 truncate">{archivo.name}</div>
                            <div className="text-xs text-gray-500">{formatTamano(archivo.size)}</div>
                        </div>
                    </div>
                    <button type="button" onClick={onQuitar} className="p-1.5 rounded-md hover:bg-gray-200" title="Quitar archivo"><X className="w-4 h-4 text-gray-500" /></button>
                </div>
            )}

            {variasHojas && onCambiarPestanas && (
                <div>
                    <div className="text-sm font-semibold text-gray-900 mb-2">Pestañas a cargar</div>
                    <div className="flex gap-3 flex-wrap">
                        {hojas.map((h) => {
                            const marcada = elegidas.includes(h.nombre);
                            return (
                                <label key={h.nombre} className={`flex items-center gap-2 px-3 py-2 rounded-lg border cursor-pointer text-sm ${marcada ? 'border-purple-300 bg-purple-50 text-purple-900' : 'border-gray-200 bg-white text-gray-600'}`}>
                                    <input type="checkbox" checked={marcada} onChange={() => alternar(h.nombre)} className="w-4 h-4 accent-purple-700" />
                                    <span className="font-semibold">{h.pestana || h.nombre}</span>
                                </label>
                            );
                        })}
                    </div>
                    <div className={`text-xs mt-2 ${elegidas.length ? 'text-gray-500' : 'text-red-600 font-semibold'}`}>
                        {elegidas.length ? 'Puedes cargar las pestañas por separado.' : 'Elige al menos una pestaña.'}
                    </div>
                </div>
            )}
        </div>
    );
};

export default SeleccionArchivo;
