/* eslint-disable react/prop-types */
// Marco común de las pantallas del Módulo de Carga: encabezado y menú de la app, y pestañas del módulo.
import { useNavigate } from 'react-router-dom';
import { FileUp, History } from 'lucide-react';
import Header from '../header';
import Sidebar from '../sidebar';
import { TabButton } from '../TabButton';
import '../../css/cargaDatos.css';

export const RUTA_CARGA = '/cargaDatos';

export const PestanasCarga = ({ activa }) => {
    const navigate = useNavigate();
    return (
        <div className="flex gap-2 bg-white rounded-xl p-1.5 border border-gray-200 shadow-sm w-fit">
            <TabButton active={activa === 'disponibles'} onClick={() => navigate(RUTA_CARGA)} icon={FileUp}>Cargas disponibles</TabButton>
            <TabButton active={activa === 'historial'} onClick={() => navigate(`${RUTA_CARGA}/historial`)} icon={History}>Historial de cargas</TabButton>
        </div>
    );
};

const PantallaCarga = ({ children }) => (
    <div className="app-container">
        <Header />
        <div className="main-container">
            <Sidebar />
            <main className="main-content p-6">
                <div className="w-full mx-auto space-y-6">{children}</div>
            </main>
        </div>
    </div>
);

export default PantallaCarga;
