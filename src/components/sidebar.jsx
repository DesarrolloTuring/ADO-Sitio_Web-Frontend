
import { useNavigate, useLocation } from 'react-router-dom';
import '../css/sidebar.css';
import { useSidebar } from '../hooks/sidebarContext';
import { useSync } from '../hooks/contextSync';
import { useProcess } from '../hooks/contextProcess';
import { BsCloudUpload, BsFileEarmarkText } from "react-icons/bs";
import { GrCycle } from "react-icons/gr";
// import { GrCycle, GrDocument } from "react-icons/gr";
import { BiNotepad } from "react-icons/bi";
// import { FiEdit3 } from "react-icons/fi";
import { ImTable2 } from "react-icons/im";
import { withContext } from '../routes';
import { useAuth } from '../context/AuthContext';
import { RiBriefcase4Line } from "react-icons/ri";

const Sidebar = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { isSidebarOpen } = useSidebar();
    const { syncInProgress } = useSync();
    const { ProcessInProgress } = useProcess();
    const { user } = useAuth();

    const navigateTo = (path) => {
        if (syncInProgress && (path === '/executeStoreProcedure' || path === '/editorDeRegistros')) {
            return;
        }
        if (ProcessInProgress && (path === '/sincronizacion' || path === '/administradorCatalogos')) {
            return;
        }
        navigate(withContext(path));
    };

    const menuItems = [
        {
            pathString: '/executeStoreProcedure',
            icon: GrCycle,
            text: 'Ejecutar procesos',
            checkPathAgainst: '/executeStoreProcedure',
            disabledCondition: syncInProgress,
            requiredPermissions: ['Ejecutar_Procesos']
        },
        {
            pathString: '/sincronizacion',
            icon: BsCloudUpload,
            text: 'Sincronización',
            checkPathAgainst: '/sincronizacion',
            disabledCondition: ProcessInProgress,
            requiredPermissions: ['Sincronizar']
        },
        {
            pathString: '/adminVariables',
            icon: BsFileEarmarkText,
            text: 'Admin. variables',
            checkPathAgainst: '/adminVariables',
            requiredPermissions: ['Agregar_Variables', 'Editar_Variables', 'Eliminar_Variables']
        },
        // {
        //     pathString: '/editorDeRegistros',
        //     icon: FiEdit3,
        //     text: 'Editor de registros',
        //     checkPathAgainst: '/editorDeRegistros',
        //     disabledCondition: syncInProgress,

        //     requiredPermissions: []
        // },
        // {
        //     pathString: '/cargarInformacion',
        //     icon: GrDocument,
        //     text: 'Carga de registros',
        //     checkPathAgainst: '/cargarInformacion',
        //     requiredPermissions: []
        // },
        // {
        //     pathString: '/administradorCatalogos',
        //     icon: ImTable2,
        //     text: 'Admin. catálogos',
        //     checkPathAgainst: '/administradorCatalogos',
        //     disabledCondition: ProcessInProgress,
        //     requiredPermissions: []
        // },
        // {
        //     pathString: '/registroLogs',
        //     icon: BiNotepad,
        //     text: 'Logs',
        //     checkPathAgainst: '/registroLogs',
        //     requiredPermissions: []
        // },
        // {
        //     pathString: '/adminPermisos',
        //     icon: RiBriefcase4Line,
        //     text: 'Administración',
        //     checkPathAgainst: '/adminPermisos',
        //     requiredPermissions: ['Administración']
        // },
    ];


    const checkUserPermissions = (itemPermissions) => {
        if (!itemPermissions || itemPermissions.length === 0) return true;
        if (!user || !user.permisos || !Array.isArray(user.permisos)) return false;
        return itemPermissions.some(permission => user.permisos.includes(permission));
    };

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
                        const hasPermission = checkUserPermissions(item.requiredPermissions);
                        if (!hasPermission) return null;

                        const IconComponent = item.icon;
                        const isActive = location.pathname.includes(item.checkPathAgainst);
                        const isDisabled = item.disabledCondition;

                        return (
                            <div
                                key={item.pathString}
                                className={
                                    isSidebarOpen
                                        ? "submenu-item text-sm flex gap-2 items-center text-center"
                                        : `submenu-item-2 ${isActive ? 'active' : ''} ${isDisabled ? 'disabled' : ''}`
                                }
                                style={{
                                    backgroundColor: isActive ? '#5F2167' : '',
                                    color: isActive ? '#FFFFFF' : (isDisabled ? 'rgb(168, 168, 168)' : ''),
                                    cursor: isDisabled ? 'not-allowed' : 'pointer',
                                }}
                                onClick={() => !isDisabled && navigateTo(item.pathString)}
                            >
                                {isSidebarOpen ? (
                                    // ---- VISTA EXPANDIDA ----
                                    <>
                                        <IconComponent className="icon h-5" style={{ color: isDisabled ? 'rgb(168, 168, 168)' : '' }} />
                                        <span className="submenu-item-text">{item.text}</span>
                                    </>
                                ) : (
                                    // ---- VISTA COLAPSADA (CORREGIDA) ----
                                    <>
                                        <IconComponent className="h-6 w-6" style={{ color: isDisabled ? 'rgb(168, 168, 168)' : '' }} />
                                        <span className={`tooltip-text ${isActive ? 'active' : ''} ${isDisabled ? 'disabled' : ''}`}>
                                            {item.text}
                                        </span>
                                    </>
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