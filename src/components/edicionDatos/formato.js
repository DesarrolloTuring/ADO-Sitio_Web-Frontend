// Formato de los valores de un registro en las pantallas del Módulo de Edición.
import { formatNumero } from '../cargaDatos/formato';

const vacio = (v) => v === '' || v === undefined || v === null;

/** Valor como se ve en la tabla y en el panel: montos con separadores de miles; vacío si no hay valor. */
export const mostrarValor = (columna, valor) => {
    if (vacio(valor)) return '';
    return columna.tipo === 'NUMERO' && !Number.isNaN(Number(valor)) ? formatNumero(valor, 2) : String(valor);
};
