import React, { useState, useEffect } from 'react';
import '../css/generalModulos.css';
import '../css/sincronizacion.css';
import Header from "../components/header";
import Sidebar from "../components/sidebar";
import imgGCP from "../assets/images/GCP.png";
import imgOnpremise from "../assets/images/onpremise.png";
import imgFlecha from "../assets/images/flecha.png";
import { sincronizacionCompleta, ultimaSincronizacion } from '../api/sincronizacion';
import ModalMessage from '../components/modalMessage';

const Sincronizacion = () => {
    const [sincStatus, setSincStatus] = useState({
        lastSync: null,
        isSuccessful: true
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);

    useEffect(() => {
        const fetchUltimaSincronizacion = async () => {
            try {
                const response = await ultimaSincronizacion();
                console.log(response);
                if (response.success) {
                    setSincStatus({
                        lastSync: response.data.timestamp,
                        isSuccessful: response.data.successful
                    });
                } else {
                    setError(response.message);
                }
            } catch (error) {
                setError('Error al obtener la última sincronización');
                console.error(error);
            }
        };

        fetchUltimaSincronizacion();
    }, []);


    const formatDate = (date) => {
        if (!date) return 'No hay registros';
        
        // Crear un objeto Date con el timestamp UTC
        const utcDate = new Date(date);
        
        // Formatear la fecha manteniendo UTC
        return utcDate.toLocaleString('es-ES', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            timeZone: 'UTC' 
        });
    };

    const handleSincronizacionCambios = async () => {
      //logica para sincronizar cambios
    };
    

    const handleSincronizacionCompleta = async () => {
        setLoading(true);
        setError(null);

        try {
            const response = await sincronizacionCompleta();
            
            if (response.success) {
                // Después de sincronizar, obtener el último estado
                const lastSyncResponse = await ultimaSincronizacion();
                if (lastSyncResponse.success) {
                    setSincStatus({
                        lastSync: lastSyncResponse.data.timestamp,
                        isSuccessful: lastSyncResponse.data.successful
                    });
                }
                
                alert('Sincronización completada exitosamente');
            } else {
                throw new Error(response.message);
            }
        } catch (error) {
            setError(error.message);
            alert(`Error en la sincronización: ${error.message}`);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="app-container">
            <Header />
            <div className="main-container">
                <Sidebar />
                <main className="main-content">
                    <h1 className="main-content__title">Sincronizar base de datos</h1>
                    <div className="sync">
                        <div className="sync__diagram">
                            <div className="sync__database sync__database--onpremise">
                                <span className="sync__label">On-Premise</span>
                                <img src={imgOnpremise} alt="On-Premise Database" className="sync__icon" />
                            </div>

                            <div className="sync__arrows">
                                <img
                                    src={imgFlecha}
                                    alt="Right arrow"
                                    className={`sync__arrow ${loading ? 'sync__arrow--animate' : ''}`}
                                />
                                <img
                                    src={imgFlecha}
                                    alt="Left arrow"
                                    className={`sync__arrow sync__arrow--left ${loading ? 'sync__arrow--animate' : ''}`}
                                />
                            </div>

                            <div className="sync__database sync__database--cloud">
                                <span className="sync__label">GCP</span>
                                <img src={imgGCP} alt="GCP Database" className="sync__icon" />
                            </div>
                        </div>

                        <div className="sync__actions">
                            <div className="sync__info">
                                <div className="sync__timestamp">
                                    Última sincronización: {' '}
                                    <span className={`sync__date ${!sincStatus.isSuccessful ? 'sync__date--error' : ''}`}>
                                        
                                    </span>
                                </div>
                                {error && <div className="sync__error">{error}</div>}
                            </div>
                            <button
                                className={`sync__button sync__button--changes ${loading ? 'sync__button--loading' : ''}`}
                                onClick={handleSincronizacionCambios}
                                disabled={loading}
                            >
                                {loading ? 'Sincronizando...' : 'Sincronizar cambios'}
                            </button>
                            <div className="sync__info">
                                <div className="sync__timestamp">
                                    Última sincronización: {' '}
                                    <span className={`sync__date ${!sincStatus.isSuccessful ? 'sync__date--error' : ''}`}>
                                        {formatDate(sincStatus.lastSync)}
                                    </span>
                                </div>
                                {error && <div className="sync__error">{error}</div>}
                            </div>
                            <button
                                className={`sync__button sync__button--complete ${loading ? 'sync__button--loading' : ''}`}
                                onClick={handleSincronizacionCompleta}
                                disabled={loading}
                            >
                                {loading ? 'Sincronizando...' : 'Sincronización completa'}
                            </button>
                        </div>

                    </div>
                </main>
            </div>
        </div>
    );
};

export default Sincronizacion;
