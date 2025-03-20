import { useNavigate, useLocation } from 'react-router-dom';
import '../css/sidebar.css';
import { useSidebar } from '../hooks/sidebarContext';
import { useSync } from '../hooks/contextSync';
import { useProcess } from '../hooks/contextProcess';

const Sidebar = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { isSidebarOpen } = useSidebar();
    const { syncInProgress } = useSync(); 
    const { ProcessInProgress } = useProcess();


    const navigateTo = (path) => {
        if (syncInProgress && (path === '/executeStoreProcedure' || path === '/editorDeRegistros')) {
            return;
        }
        if (ProcessInProgress && path === '/sincronizacion' || path === '/administradorCatalogos') {
            return;
            }
        navigate(path);
    };

    return (
        isSidebarOpen && (
            <nav className="sidebar">
                <div className="sidebar-item selected">
                    <div className="sidebar-item-header">Admin Web</div>
                </div>
                <div className="sidebar-item">
                    <div className="submenu">
                        <div
                            className="submenu-item"
                            style={{
                                backgroundColor: location.pathname.includes('/executeStoreProcedure') ? 'rgba(153, 159, 166, 0.5)' : '',
                                color: syncInProgress ? 'rgb(168, 168, 168)' : '',
                            }}
                            onClick={() => navigateTo('/executeStoreProcedure')}
                        >
                            Ejecutar procesos
                        </div>
                        <div
                            className="submenu-item"
                            style={{
                                backgroundColor: location.pathname.includes('/sincronizacion') ? 'rgba(153, 159, 166, 0.5)' : '',
                                color: ProcessInProgress ? 'rgb(168, 168, 168)' : '',
                            }}
                            onClick={() => navigateTo('/sincronizacion')}
                        >
                            Sincronización
                        </div>
                        <div
                            className="submenu-item"
                            style={{
                                backgroundColor: location.pathname === '/adminVariables' ? 'rgba(153, 159, 166, 0.5)' : '',
                            }}
                            onClick={() => navigateTo('/adminVariables')}
                        >
                            Admin. variables
                        </div>
                        <div
                            className="submenu-item"
                            style={{
                                backgroundColor: location.pathname === '/editorDeRegistros' ? 'rgba(153, 159, 166, 0.5)' : '',
                                color: syncInProgress ? 'rgb(168, 168, 168)' : '',
                            }}
                            onClick={() => navigateTo('/editorDeRegistros')}
                        >
                            Editar registros
                        </div>
                        <div
                            className="submenu-item"
                            style={{
                                backgroundColor: location.pathname === '/cargarInformacion' ? 'rgba(153, 159, 166, 0.5)' : '',
                            }}
                            onClick={() => navigateTo('/cargarInformacion')}
                        >
                            Cargar indicadores
                        </div>


                        <div
                            className="submenu-item"
                            style={{
                                backgroundColor: location.pathname === '/administradorCatalogos' ? 'rgba(153, 159, 166, 0.5)' : '',
                                color: ProcessInProgress ? 'rgb(168, 168, 168)' : '',
                            }}
                            onClick={() => navigateTo('/administradorCatalogos')}
                        >
                            Admin. catálogos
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
