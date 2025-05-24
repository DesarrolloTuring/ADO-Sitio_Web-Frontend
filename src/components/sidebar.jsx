import { useNavigate, useLocation } from 'react-router-dom';
import '../css/sidebar.css'; // Asegúrate que la ruta a tu CSS es correcta
import { useSidebar } from '../hooks/sidebarContext';
import { useSync } from '../hooks/contextSync';
import { useProcess } from '../hooks/contextProcess';
import { BsCloudUpload, BsFileEarmarkText } from "react-icons/bs";
import { GrCycle, GrDocument } from "react-icons/gr";
import { BiNotepad } from "react-icons/bi";
import { FiEdit3 } from "react-icons/fi";
import { ImTable2 } from "react-icons/im";
import { withContext } from '../routes';

const Sidebar = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { isSidebarOpen } = useSidebar();
    const { syncInProgress } = useSync();
    const { ProcessInProgress } = useProcess();

    const navigateTo = (path) => {
        // Tu lógica de navigateTo existente sin cambios
        if (syncInProgress && (path === '/executeStoreProcedure' || path === '/editorDeRegistros')) {
            return;
        }
        if (ProcessInProgress && (path === '/sincronizacion' || path === '/administradorCatalogos')) {
            return;
        }
        navigate(withContext(path));
    };

    const menuItems = [
        { pathString: '/executeStoreProcedure', icon: GrCycle, text: 'Ejecutar procesos', checkPathAgainst: '/executeStoreProcedure', disabledCondition: syncInProgress },
        { pathString: '/sincronizacion', icon: BsCloudUpload, text: 'Sincronización', checkPathAgainst: '/sincronizacion', disabledCondition: ProcessInProgress },
        { pathString: '/adminVariables', icon: BsFileEarmarkText, text: 'Admin. variables', checkPathAgainst: '/adminVariables' },
        { pathString: '/editorDeRegistros', icon: FiEdit3, text: 'Editor de registros', checkPathAgainst: '/editorDeRegistros', disabledCondition: syncInProgress },
        { pathString: '/cargarInformacion', icon: GrDocument, text: 'Carga de registros', checkPathAgainst: '/cargarInformacion' },
        { pathString: '/administradorCatalogos', icon: ImTable2, text: 'Admin. catálogos', checkPathAgainst: '/administradorCatalogos', disabledCondition: ProcessInProgress },
        { pathString: '/registroLogs', icon: BiNotepad, text: 'Logs', checkPathAgainst: '/registroLogs' },
        { pathString: '/adminPermisos', icon: BiNotepad, text: 'Administración', checkPathAgainst: '/adminPermisos' },
    ];

    return (
        <nav className={isSidebarOpen ? "sidebar" : "sidebar-2"}>
            {isSidebarOpen && (
                <div className="sidebar-item selected">
                    <div className="sidebar-item-header">Aplicativo Web</div>
                </div>
            )}
            <div className="sidebar-item">
                <div className="submenu">
                    {menuItems.map(item => {
                        const IconComponent = item.icon;
                        // Determina si el ítem está activo (para el fondo)
                        const isActive = location.pathname.includes(item.checkPathAgainst);
                        // Determina si el ítem está deshabilitado (para el color del texto/icono)
                        const isDisabled = item.disabledCondition;

                        return (
                            <div
                                key={item.pathString}
                                className={isSidebarOpen ? "submenu-item text-sm flex gap-2 items-center text-center" : "submenu-item-2 tooltip-container"}
                                style={{
                                    backgroundColor: isActive ? '#5F2167' : '',
                                    color: isActive ? '#FFFFFF' : '',
                                    // color: isDisabled ? 'rgb(168, 168, 168)' : '',
                                    cursor: isDisabled ? 'not-allowed' : 'pointer',
                                }}
                                onClick={() => !isDisabled && navigateTo(item.pathString)}
                            >
                                {isSidebarOpen ? (
                                    <IconComponent className="icon h-5" />
                                ) : (
                                    <div >
                                        <IconComponent className="h-6 w-6" />
                                        {!isSidebarOpen && (
                                            <span className="tooltip-text text-sm">{item.text}</span>
                                        )}
                                    </div>

                                )}
                                {isSidebarOpen && (
                                    <span className="submenu-item-text">{item.text}</span>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>
        </nav>
    );
};

export default Sidebar;