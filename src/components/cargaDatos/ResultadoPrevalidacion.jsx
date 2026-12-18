/* eslint-disable react/prop-types */
// Resultado de la prevalidación: archivo rechazado y resumen del archivo correcto.
import { XCircle, CheckCircle2, Info, Download, Upload } from 'lucide-react';
import { Boton, Chip, Kpi } from './ui';
import { formatNumero, formatTamano, textoPeriodos } from './formato';

const TITULOS_ERROR = {
    FORMATO: 'No se puede cargar este archivo: no es un Excel válido.',
    NOMBRE: 'No se puede cargar este archivo: el nombre no es válido.',
    PESTANA: 'No se puede cargar este archivo: faltan pestañas.',
    COLUMNAS: 'No se puede cargar este archivo: las columnas no coinciden con el layout.',
    VACIOS: 'No se puede cargar este archivo: hay celdas vacías en columnas esenciales.',
    COLUMNAS_EXTRA: 'No se puede cargar este archivo: hay información fuera de las columnas del layout.',
    TIPO: 'No se puede cargar este archivo: hay valores con un tipo de dato o un formato incorrecto.',
    CATALOGO: 'No se puede cargar este archivo: hay valores que no existen en los catálogos.',
    DUPLICADOS: 'No se puede cargar este archivo: hay registros repetidos.',
    ARCHIVO_REPETIDO: 'No se puede cargar este archivo: ya se cargó antes.',
    PERIODOS: 'No se puede cargar este archivo: debe traer un solo periodo.',
    PERIODO_NO_VIGENTE: 'No se puede cargar este archivo: el periodo no es el vigente.',
    REGLA_NO_CUMPLIDA: 'No se puede cargar este archivo: hay valores que no cumplen las reglas del portal.',
    REGLA_MAL_CONFIGURADA: 'No se puede cargar este archivo: hay una regla del portal mal configurada.',
    ID_BORRADO: 'No se puede cargar esta corrección: hay registros que ya existen y vienen sin su ID.',
    SIN_ID: 'No se puede cargar esta corrección: el archivo no trae la columna ID.',
    ID_INVALIDO: 'No se puede cargar esta corrección: hay registros que no son de esta carga.',
    ID_REPETIDO: 'No se puede cargar esta corrección: hay ID repetidos.',
    REGISTRO_NUEVO: 'No se puede cargar esta corrección: trae registros nuevos y solo se pueden actualizar los descargados.',
    FALTANTES: 'No se puede cargar esta corrección: faltan registros de los que se descargaron.',
    SIN_CAMBIOS: 'No hay nada que corregir: el archivo es igual a la carga.',
};

export const TablaErrores = ({ errores }) => (
    <div className="overflow-auto border border-gray-200 rounded-lg">
        <table className="tabla-compacta">
            <thead><tr><th>Pestaña</th><th>Columna</th><th>Celda</th><th>Se esperaba</th><th>Se encontró</th><th>Detalle</th></tr></thead>
            <tbody>
                {errores.map((e, i) => (
                    <tr key={i}>
                        <td className="whitespace-nowrap font-semibold">{e.pestana}</td>
                        <td className="whitespace-nowrap">{e.columna}</td>
                        <td className="font-mono whitespace-nowrap">{e.celda}</td>
                        <td className="whitespace-nowrap text-gray-700">{e.esperado}</td>
                        <td><span className="font-mono text-red-700 bg-red-50 px-1.5 py-0.5 rounded">{e.encontrado}</span></td>
                        <td className="text-gray-700">{e.detalle}</td>
                    </tr>
                ))}
            </tbody>
        </table>
    </div>
);

/** Registros del archivo que ya existen en el periodo: pestaña, fila, el registro y la carga con la que coincide. */
const TablaRepetidosExistentes = ({ errores }) => (
    <div className="overflow-auto border border-gray-200 rounded-lg">
        <table className="tabla-compacta">
            <thead><tr><th>Pestaña</th><th>Fila</th><th>Registro repetido ({errores[0]?.columna?.split(' + ').map((c) => c.toLowerCase()).join(' · ')})</th><th>Ya existe en la carga</th></tr></thead>
            <tbody>
                {errores.map((e, i) => (
                    <tr key={i}>
                        <td className="whitespace-nowrap font-semibold">{e.pestana}</td>
                        <td className="font-mono whitespace-nowrap">{String(e.celda).replace('Fila ', '')}</td>
                        <td><span className="font-mono text-red-700 bg-red-50 px-1.5 py-0.5 rounded">{e.encontrado}</span></td>
                        <td className="font-mono text-xs text-purple-700 whitespace-nowrap">{String(e.detalle).replace('Ya existe en la carga ', '')}</td>
                    </tr>
                ))}
            </tbody>
        </table>
    </div>
);

const TablaDesconocidos = ({ valores }) => (
    <div className="overflow-auto border border-gray-200 rounded-lg">
        <table className="tabla-compacta">
            <thead><tr><th>Catálogo</th><th>Columna</th><th>Valor del archivo</th><th>¿Quisiste decir?</th><th className="text-right">Filas</th></tr></thead>
            <tbody>
                {valores.map((v) => (
                    <tr key={`${v.columna}|${v.valor}`}>
                        <td className="whitespace-nowrap font-semibold">{v.catalogo}</td>
                        <td className="whitespace-nowrap">{v.columna}</td>
                        <td><span className="font-mono text-red-700 bg-red-50 px-1.5 py-0.5 rounded">{v.valor}</span></td>
                        <td>{v.sugerencia ? <span className="font-mono text-green-800 bg-green-50 px-1.5 py-0.5 rounded">{v.sugerencia}</span> : <span className="text-gray-400">—</span>}</td>
                        <td className="text-right tabular-nums">{formatNumero(v.filas)}</td>
                    </tr>
                ))}
            </tbody>
        </table>
    </div>
);

export const ResultadoError = ({ resultado, ejemploNombre, onDescargarPlantilla, onElegirOtro }) => (
    <div className="bg-white rounded-xl shadow-sm border border-red-200 overflow-hidden">
        <div className="flex items-start gap-4 px-6 py-5 bg-red-50 border-b border-red-100">
            <XCircle className="w-8 h-8 text-red-600 shrink-0" />
            <div>
                <div className="text-lg font-bold text-red-900">{resultado.tipoError === 'DUPLICADOS_EXISTENTES' && resultado.periodos?.length ? `El archivo trae registros que ya existen en ${textoPeriodos(resultado.periodos)}` : (TITULOS_ERROR[resultado.tipoError] || 'No se puede cargar este archivo: no tiene la estructura necesaria.')}</div>
                {resultado.resumen && <div className="text-sm text-red-800 mt-1">{resultado.resumen}</div>}
                <div className="text-xs text-red-700/80 mt-2">Archivo: <span className="font-semibold">{resultado.archivo?.nombre}</span> · No se envió nada.</div>
            </div>
        </div>
        <div className="p-6 space-y-5">
            {resultado.tipoError === 'NOMBRE' && ejemploNombre && (
                <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
                    <Info className="w-4 h-4 text-amber-600 mt-0.5 shrink-0" />
                    <span>Renómbralo, por ejemplo <strong className="font-mono">{ejemploNombre}</strong>, y vuelve a cargarlo.</span>
                </div>
            )}
            {resultado.errores?.length > 0 && (
                <div>
                    <div className="text-sm font-semibold text-gray-900 mb-2">Qué falló</div>
                    {resultado.tipoError === 'DUPLICADOS_EXISTENTES' ? <TablaRepetidosExistentes errores={resultado.errores} /> : <TablaErrores errores={resultado.errores} />}
                    {resultado.totalErrores > resultado.errores.length && (
                        <div className="text-xs text-gray-500 mt-2">Se muestran {formatNumero(resultado.errores.length)} de {formatNumero(resultado.totalErrores)} errores.</div>
                    )}
                </div>
            )}
            {resultado.valoresDesconocidos?.length > 0 && (
                <div>
                    <div className="text-sm font-semibold text-gray-900 mb-2">Valores que no existen en los catálogos</div>
                    <TablaDesconocidos valores={resultado.valoresDesconocidos} />
                    <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 mt-3">
                        <Info className="w-4 h-4 text-amber-600 mt-0.5 shrink-0" />
                        <span>Si son valores nuevos, solicita el alta al administrador de catálogos y vuelve a cargar el archivo.</span>
                    </div>
                </div>
            )}
            <div className="flex gap-3 justify-end">
                {onDescargarPlantilla && !['DUPLICADOS_EXISTENTES', 'PERIODO_NO_VIGENTE', 'REGLA_MAL_CONFIGURADA'].includes(resultado.tipoError) && <Boton variante="secundario" icon={Download} onClick={onDescargarPlantilla}>Descargar layout</Boton>}
                <Boton icon={Upload} onClick={onElegirOtro}>Elegir otro archivo</Boton>
            </div>
        </div>
    </div>
);

/** Encabezado verde y números principales del archivo correcto. */
export const ResumenExito = ({ resultado, correccion, children }) => {
    const { conteo } = resultado;
    const ceros = resultado.hojas.reduce((s, h) => s + (h.vaciosEnCero || 0), 0);
    return (
        <div className="bg-white rounded-xl shadow-sm border border-green-200 overflow-hidden">
            <div className="flex items-start gap-4 px-6 py-5 bg-green-50 border-b border-green-100">
                <CheckCircle2 className="w-8 h-8 text-green-600 shrink-0" />
                <div>
                    <div className="text-lg font-bold text-green-900">{correccion ? 'El archivo corregido es válido' : 'El archivo cumple con la estructura del layout'}</div>
                    <div className="text-xs text-green-800/80 mt-1">Archivo: <span className="font-semibold">{resultado.archivo?.nombre}</span> · {formatTamano(resultado.archivo?.tamano)}</div>
                </div>
            </div>
            <div className="p-6 space-y-5">
                {!correccion && (
                    <div className="flex items-center gap-2 flex-wrap text-sm">
                        <span className="text-gray-500">Pestañas elegidas:</span>
                        {resultado.hojas.map((h) => <Chip key={h.nombre} color="verde">{h.pestana || h.nombre}</Chip>)}
                    </div>
                )}
                {correccion ? (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        <Kpi etiqueta="Registros" valor={formatNumero(conteo.registros)} color="text-purple-700" fondo="bg-purple-50" />
                        <Kpi etiqueta="Actualizaciones" valor={formatNumero(conteo.actualizaciones)} color="text-amber-700" fondo="bg-amber-50" />
                        <Kpi etiqueta="Sin cambios" valor={formatNumero(conteo.sinCambios)} color="text-gray-600" />
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        <Kpi etiqueta="Registros a cargar" valor={formatNumero(conteo.registros)} color="text-purple-700" fondo="bg-purple-50" />
                        <Kpi etiqueta="Periodos" valor={textoPeriodos(resultado.periodos)} tamano="text-base" />
                    </div>
                )}
                {resultado.existentes?.length > 0 && (
                    <div className="flex items-start gap-1.5 text-sm text-gray-600">
                        <Info className="w-4 h-4 mt-0.5 shrink-0 text-indigo-600" />
                        <span>Se agregarán registros a {resultado.existentes.map((e) => `${e.periodo} (ya tenía ${formatNumero(e.registros)})`).join(', ')}. Ninguno de los registros del archivo existe todavía.</span>
                    </div>
                )}
                {ceros > 0 && (
                    <div className="flex items-start gap-1.5 text-sm text-gray-600">
                        <Info className="w-4 h-4 mt-0.5 shrink-0 text-indigo-600" />
                        <span><strong>{formatNumero(ceros)}</strong> {ceros === 1 ? 'celda vacía' : 'celdas vacías'} en columnas numéricas se {ceros === 1 ? 'cargará' : 'cargarán'} como 0.</span>
                    </div>
                )}
                {children}
            </div>
        </div>
    );
};
