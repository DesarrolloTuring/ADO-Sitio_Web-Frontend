/* eslint-disable react/prop-types */
// Avance por etapas en QA y en Producción. Las etapas las define el backend (dependen del proceso real en BigQuery).
import { Check, Copy, Loader2, X } from 'lucide-react';
import { ESTADO, AMBIENTE, LISTA_AMBIENTES } from './constantes';
import { EstatusPill } from './ui';
import { formatDuracion } from './formato';
import { useAhora } from '../../hooks/useCargaDatos';

const AMBIENTES = [[AMBIENTE.QA, 'QA'], [AMBIENTE.PROD, 'Producción']];

const FilaAmbiente = ({ nombre, ambiente, etapas, ahora, compacto }) => {
    const { estatus } = ambiente;
    const enCurso = estatus === ESTADO.EN_PROCESO;
    const error = estatus === ESTADO.ERROR;
    // Etapa actual o, si hubo error, la etapa donde falló. Sin dato de etapa, el error se muestra en la primera (lo más común: el destino rechazó el envío).
    const indice = Math.max(0, etapas.findIndex((e) => e.id === ambiente.etapa));
    const transcurrido = enCurso && ambiente.inicio ? ahora - new Date(ambiente.inicio).getTime() : 0;
    const avance = estatus === ESTADO.PENDIENTE ? 0
        : error ? (indice + 1) / etapas.length
            : !enCurso ? 1
            : ambiente.estimadoSegundos ? Math.min(transcurrido / (ambiente.estimadoSegundos * 1000), 0.99) : (indice + 0.5) / etapas.length;

    return (
        <div className="grid grid-cols-[110px_1fr] gap-4 items-center">
            <div>
                <div className="font-bold text-gray-900">{nombre}</div>
                <div className="mt-1"><EstatusPill estatus={estatus} enCola={ambiente.enCola} /></div>
            </div>
            <div className="space-y-2">
                <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${etapas.length}, minmax(0, 1fr))` }}>
                    {etapas.map((etapa, i) => {
                        const fallo = error && i === indice;
                        const hecha = estatus === ESTADO.COMPLETADA || ((error || enCurso) && i < indice);
                        const actual = enCurso && i === indice;
                        return (
                            <div key={etapa.id} className="flex flex-col items-center text-center relative">
                                {i > 0 && <div className={`absolute top-3.5 right-1/2 h-0.5 ${hecha || actual || fallo ? 'bg-purple-600' : 'bg-gray-200'}`} style={{ width: 'calc(100% + 0.5rem)' }} />}
                                <div className={`relative z-10 w-7 h-7 rounded-full flex items-center justify-center border-2 ${fallo ? 'bg-red-500 border-red-500 text-white'
                                    : hecha ? 'bg-purple-700 border-purple-700 text-white'
                                        : actual ? 'bg-white border-purple-700 text-purple-700'
                                            : 'bg-white border-gray-300 text-gray-400'}`}
                                >
                                    {fallo ? <X className="w-3.5 h-3.5" /> : hecha ? <Check className="w-3.5 h-3.5" /> : actual ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <span className="text-[11px] font-bold">{i + 1}</span>}
                                </div>
                                <div className={`mt-1.5 text-xs font-semibold ${hecha || actual ? 'text-gray-900' : fallo ? 'text-red-700' : 'text-gray-400'}`}>{fallo ? 'Error' : etapa.nombre}</div>
                                {!compacto && <div className="text-[11px] text-gray-400">{etapa.descripcion}</div>}
                            </div>
                        );
                    })}
                </div>
                <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div className={`h-full rounded-full transition-all duration-500 ${error ? 'bg-red-500' : 'bg-purple-700'} ${enCurso && !ambiente.enCola ? 'carga-barra-rayas' : ''}`} style={{ width: `${Math.round(avance * 100)}%` }} />
                </div>
                {enCurso && ambiente.enCola && <div className="text-xs text-slate-600">Tu carga empezará cuando termine la anterior.</div>}
                {ambiente.error && <div className="text-xs text-red-700">{ambiente.error}</div>}
            </div>
        </div>
    );
};

const SeguimientoEtapas = ({ proceso, etapas, compacto = false, onCopiar }) => {
    const enCurso = proceso.estatus === ESTADO.EN_PROCESO;
    const ahora = useAhora(enCurso);
    const activo = LISTA_AMBIENTES.map((a) => proceso.ambientes[a]).find((a) => a.estatus === ESTADO.EN_PROCESO);
    const transcurrido = activo?.inicio ? ahora - new Date(activo.inicio).getTime() : null;
    const estimado = activo?.estimadoSegundos ? activo.estimadoSegundos * 1000 : null;
    const soloQA = enCurso && proceso.ambientes[AMBIENTE.PROD].estatus === ESTADO.PENDIENTE;

    return (
        <div className={compacto ? 'space-y-4' : 'space-y-6'}>
            <div className="flex items-start justify-between gap-4 flex-wrap">
                <div>
                    <div className="text-xs font-semibold uppercase tracking-wide text-gray-500">ID de carga</div>
                    <div className="flex items-center gap-2 mt-1">
                        <span className="font-mono text-base font-semibold text-gray-900">{proceso.id}</span>
                        {onCopiar && <button type="button" onClick={onCopiar} className="p-1 rounded hover:bg-gray-100" title="Copiar ID"><Copy className="w-3.5 h-3.5 text-gray-400" /></button>}
                    </div>
                </div>
                <div className="flex items-center gap-6 text-sm">
                    {activo && !activo.enCola && (
                        <>
                            <div><div className="text-xs text-gray-500">Tiempo transcurrido</div><div className="font-semibold text-gray-900 tabular-nums">{formatDuracion(transcurrido)}</div></div>
                            {estimado && <div><div className="text-xs text-gray-500">Tiempo estimado</div><div className="font-semibold text-gray-900 tabular-nums">≈ {formatDuracion(estimado)}</div></div>}
                            {estimado && <div><div className="text-xs text-gray-500">Tiempo restante</div><div className="font-semibold text-gray-900 tabular-nums">{formatDuracion(Math.max(0, estimado - transcurrido))}</div></div>}
                        </>
                    )}
                    <EstatusPill estatus={proceso.estatus} enCola={proceso.ambientes[AMBIENTE.QA].enCola} />
                </div>
            </div>
            <div className="space-y-5">
                {AMBIENTES.map(([clave, nombre]) => (
                    <FilaAmbiente key={clave} nombre={nombre} ambiente={proceso.ambientes[clave]} etapas={etapas} ahora={ahora} compacto={compacto} />
                ))}
            </div>
            {soloQA && <div className="text-xs text-gray-500">Al terminar QA, la carga se pasa a Producción desde el historial.</div>}
        </div>
    );
};

export default SeguimientoEtapas;
