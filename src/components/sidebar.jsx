import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import '../css/sidebar.css';
import { useSidebar } from './sidebarContext';

const Sidebar = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { isSidebarOpen } = useSidebar();

    const navigateTo = (path) => {
        navigate(path);
    };

    return (
        isSidebarOpen && (
            <nav className="sidebar">
                <div className="sidebar-item selected">
                    <div className="sidebar-item-header">Cubo histórico</div>
                </div>
                <div className="sidebar-item">
                    <div className="submenu">
                        <div
                            className="submenu-item"
                            style={{
                                backgroundColor: location.pathname.includes('/executeStoreProcedure') ? 'rgba(153, 159, 166, 0.5)' : '',
                            }}
                            onClick={() => navigateTo('/executeStoreProcedure')}
                        >
                            Stored Procedures
                        </div>
                        <div
                            className="submenu-item"
                            style={{
                                backgroundColor: location.pathname === '/cargarInformacion' ? 'rgba(153, 159, 166, 0.5)' : '',
                            }}
                            onClick={() => navigateTo('/cargarInformacion')}
                        >
                            Carga de información
                        </div>
                        <div
                            className="submenu-item"
                            style={{
                                backgroundColor: location.pathname === '/editorDeRegistros' ? 'rgba(153, 159, 166, 0.5)' : '',
                            }}
                            onClick={() => navigateTo('/editorDeRegistros')}
                        >
                            Editor de registros históricos
                        </div>
                        <div
                            className="submenu-item"
                            style={{
                                backgroundColor: location.pathname === '/administradorCatalogos' ? 'rgba(153, 159, 166, 0.5)' : '',
                            }}
                            onClick={() => navigateTo('/administradorCatalogos')}
                        >
                            Administrador de catálogos
                        </div>
                        <div
                            className="submenu-item"
                            style={{
                                backgroundColor: location.pathname === '/sincronizacion' ? 'rgba(153, 159, 166, 0.5)' : '',
                            }}
                            onClick={() => navigateTo('/sincronizacion')}
                        >
                            Sincronización
                        </div>
                        <div
                            className="submenu-item"
                            style={{
                                backgroundColor: location.pathname === '/registroLogs' ? 'rgba(153, 159, 166, 0.5)' : '',
                            }}
                            onClick={() => navigateTo('/registroLogs')}
                        >
                            Registro de logs
                        </div>
                    </div>
                </div>
            </nav>
        )
    );    
};

export default Sidebar;
