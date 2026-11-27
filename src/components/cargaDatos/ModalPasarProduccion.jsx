/* eslint-disable react/prop-types */
// Confirmación para pasar a Producción una carga que ya está en QA (acuerdo del 22/10).
import { Loader2, Rocket } from 'lucide-react';
import { TIPO } from './constantes';
import { Boton, Modal } from './ui';
import { TIPOS_PROCESO } from './constantes';
import { formatNumero, textoPeriodos } from './formato';

const ModalPasarProduccion = ({ proceso, enviando, onCancelar, onConfirmar }) => (
    <Modal
        abierto={Boolean(proceso)}
        onCerrar={() => !enviando && onCancelar()}
        icono={<Rocket className="w-5 h-5 text-purple-700" />}
        titulo="Pasar a Producción"
        pie={(
            <>
                <Boton variante="secundario" disabled={enviando} onClick={onCancelar}>Cancelar</Boton>
                <Boton icon={enviando ? Loader2 : Rocket} disabled={enviando} onClick={onConfirmar}>{enviando ? 'Enviando…' : 'Pasar a Producción'}</Boton>
            </>
        )}
    >
        {proceso && (
            <div className="space-y-3 text-sm text-gray-700">
                <div>
                    {proceso.tipo === TIPO.CORRECCION ? 'La corrección' : 'La carga'} <span className="font-mono text-xs text-purple-700 font-semibold">{proceso.id}</span> de
                    {' '}<strong>{proceso.layout.tablero}</strong> ({TIPOS_PROCESO[proceso.tipo]}) ya está en QA. Se cargará en Producción con la misma información:
                </div>
                <ul className="list-disc pl-6 space-y-1">
                    <li>Periodos: <strong>{textoPeriodos(proceso.periodos)}</strong></li>
                    {proceso.tipo === TIPO.CORRECCION ? (
                        <li>
                            <strong>{formatNumero(proceso.registros.actualizaciones)}</strong> actualizaciones de <strong>{formatNumero(proceso.registros.recibidos)}</strong> registros
                        </li>
                    ) : (
                        <li><strong>{formatNumero(proceso.registros.recibidos)}</strong> registros</li>
                    )}
                </ul>
            </div>
        )}
    </Modal>
);

export default ModalPasarProduccion;
