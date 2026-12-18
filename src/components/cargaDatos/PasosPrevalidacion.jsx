/* eslint-disable react/prop-types */
// Avance visual de la prevalidación. Cada paso es una regla: cuando el resultado trae errores, el avance se detiene en la
// primera regla que falló y la marca; después se muestra el detalle de los errores (onTerminar).
import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Loader2, XCircle } from 'lucide-react';
import { Card } from '../Card';

// reglas: códigos de resultado.reglasFallidas que corresponden al paso. tipos: tipoError que lo marcan (para las reglas que se agregan desde la base de datos,
// cuya clave no se conoce de antemano).
const PASOS = {
    CARGA: [
        { texto: 'Nombre del archivo y archivo no cargado antes', reglas: ['NOMBRE', 'REPETIDO'] },
        { texto: 'Pestañas del layout presentes', reglas: ['PESTANAS'] },
        { texto: 'Columnas en su lugar y con su nombre, aunque estén ocultas', reglas: ['ENCABEZADOS'] },
        { texto: 'Información solo dentro de las columnas del layout', reglas: ['FUERA'] },
        { texto: 'Columnas esenciales con valor', reglas: ['ESENCIALES'] },
        { texto: 'Textos en mayúsculas, con guion bajo y sin caracteres especiales', reglas: ['FORMATO'] },
        { texto: 'Números donde corresponde', reglas: ['TIPO'] },
        { texto: 'Valores dados de alta en los catálogos', reglas: ['CATALOGO'] },
        { texto: 'Un solo periodo en el archivo', reglas: ['PERIODO'] },
        { texto: 'Periodo igual al vigente del portal', reglas: ['PERIODO_VIGENTE'] },
        { texto: 'Reglas de validación del portal', reglas: [], tipos: ['REGLA_NO_CUMPLIDA', 'REGLA_MAL_CONFIGURADA'] },
        { texto: 'Sin registros repetidos dentro del archivo', reglas: ['REPETIDOS'] },
        { texto: 'Sin registros que ya existan en el periodo cargado', reglas: ['EXISTENTES'] },
    ],
    CORRECCION: [
        { texto: 'Buscando la columna ID', reglas: ['ID', 'PESTANAS'] },
        { texto: 'Revisando los encabezados de las columnas', reglas: ['ENCABEZADOS'] },
        { texto: 'Revisando celdas vacías, tipos de dato y formato', reglas: ['FUERA', 'ESENCIALES', 'FORMATO', 'TIPO', 'PERIODO'] },
        { texto: 'Revisando valores contra catálogos', reglas: ['CATALOGO'] },
        { texto: 'Buscando registros repetidos', reglas: ['REPETIDOS'] },
        { texto: 'Comparando contra lo ya cargado', reglas: ['COMPARACION'] },
    ],
};
const MS_POR_PASO = 450;
const MS_PAUSA_ERROR = 1400;
const MS_PAUSA_OK = 500;

/** Índice del paso donde se detiene el avance, o la cantidad de pasos si el archivo es válido. */
const pasoDestino = (pasos, resultado) => {
    if (resultado.ok) return pasos.length;
    const i = pasos.findIndex((p) => p.reglas.some((r) => (resultado.reglasFallidas || []).includes(r)) || p.tipos?.includes(resultado.tipoError));
    return i >= 0 ? i : 0;
};

/**
 * resultado: null mientras se espera la respuesta (el primer paso queda en curso); con el resultado, el avance recorre los
 * pasos hasta el que falló (o hasta el final si es válido) y luego llama a onTerminar.
 */
const PasosPrevalidacion = ({ modo = 'CARGA', resultado = null, onTerminar }) => {
    const pasos = PASOS[modo];
    const [paso, setPaso] = useState(0);
    const terminar = useRef(onTerminar);
    terminar.current = onTerminar;
    const destino = resultado ? pasoDestino(pasos, resultado) : null;
    const conError = Boolean(resultado) && !resultado.ok;

    useEffect(() => {
        if (destino === null) return undefined;
        if (paso < destino) {
            const t = setTimeout(() => setPaso((p) => p + 1), MS_POR_PASO);
            return () => clearTimeout(t);
        }
        const t = setTimeout(() => terminar.current?.(), conError ? MS_PAUSA_ERROR : MS_PAUSA_OK);
        return () => clearTimeout(t);
    }, [paso, destino, conError]);

    return (
        <Card title="Prevalidando el archivo" subtitle="Se revisa antes de enviar nada" icon={Loader2}>
            <div className="space-y-3 py-2">
                {pasos.map(({ texto }, i) => {
                    const falla = conError && i === destino && paso === destino;
                    return (
                        <div key={texto} className="flex items-center gap-3 text-sm">
                            {i < paso ? <CheckCircle2 className="w-5 h-5 text-green-600" />
                                : falla ? <XCircle className="w-5 h-5 text-red-600" />
                                    : i === paso && paso < pasos.length ? <Loader2 className="w-5 h-5 text-purple-700 animate-spin" />
                                        : <div className="w-5 h-5 rounded-full border-2 border-gray-200" />}
                            <span className={falla ? 'text-red-700 font-semibold' : i <= paso ? 'text-gray-900' : 'text-gray-400'}>{texto}</span>
                            {falla && <span className="text-xs font-semibold text-red-700 bg-red-50 rounded-md px-2 py-0.5">Con errores</span>}
                        </div>
                    );
                })}
            </div>
        </Card>
    );
};

export default PasosPrevalidacion;
