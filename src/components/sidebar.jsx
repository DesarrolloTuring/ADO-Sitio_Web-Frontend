import { FiMenu, FiHome } from "react-icons/fi";
import { useNavigate, useLocation } from 'react-router-dom';
import '../css/sidebar.css';
import { useSidebar } from '../hooks/sidebarContext';
import { useSync } from '../hooks/contextSync';
import { useProcess } from '../hooks/contextProcess';
import { useSystemStatus } from '../hooks/useSystemStatus';
import { useAuth } from '../context/AuthContext';
import { BsCloudUpload, BsFileEarmarkText } from "react-icons/bs";
import { GrCycle, GrDocument } from "react-icons/gr";
import { BiNotepad } from "react-icons/bi";
import { FiEdit3 } from "react-icons/fi";
import { ImTable2 } from "react-icons/im";
import { RiBriefcase4Line } from "react-icons/ri";
import logo from '/mobility_ado.png';
import logo2 from '/logo2.png';
import { User } from "lucide-react"

const Sidebar = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { isSidebarOpen } = useSidebar();
    const { syncInProgress } = useSync();
    const { ProcessInProgress } = useProcess();
    const { processInProgress, syncInProgress: systemSyncInProgress } = useSystemStatus();
    const { user } = useAuth();

    const navigateTo = (path) => {
        // Lógica de bloqueo específica según requerimientos
        
        // Bloquear sincronización, administración y variables durante procesos
        if ((processInProgress || ProcessInProgress) && 
            (path === '/sincronizacion' || path === '/administradorCatalogos' || path === '/adminVariables')) {
            return;
        }
        
        // Bloquear editor de registros y ejecución de procesos durante sincronización
        if ((systemSyncInProgress || syncInProgress) && 
            (path === '/executeStoreProcedure' || path === '/editorDeRegistros')) {
            return;
        }
        
        navigate(path);
    };

    const menuItems = [
        {
            pathString: '/executeStoreProcedure',
            icon: GrCycle,
            text: 'Ejecutar procesos',
            checkPathAgainst: '/executeStoreProcedure',
            // Bloquear si hay sincronización en curso (sistema o local)
            disabledCondition: systemSyncInProgress || syncInProgress,
            requiredPermissions: ['Ejecutar_Procesos']
        },
        {
            pathString: '/sincronizacion',
            icon: BsCloudUpload,
            text: 'Sincronización',
            checkPathAgainst: '/sincronizacion',
            // Bloquear si hay proceso en curso (sistema o local)
            disabledCondition: processInProgress || ProcessInProgress,
            requiredPermissions: ['Sincronizar']
        },
        {
            pathString: '/adminVariables',
            icon: BsFileEarmarkText,
            text: 'Admin. variables',
            checkPathAgainst: '/adminVariables',
            // Bloquear si hay proceso en curso (sistema o local)
            disabledCondition: processInProgress || ProcessInProgress,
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
        //     requiredPermissions: ['Agregar_Catalogos', 'Editar_Catalogos', 'Eliminar_Catalogos']
        // },
        // {
        //     pathString: '/registroLogs',
        //     icon: BiNotepad,
        //     text: 'Logs',
        //     checkPathAgainst: '/registroLogs',
        //     requiredPermissions: ['Ver_Logs']
        // },
        {
            pathString: '/adminPermisos',
            icon: RiBriefcase4Line,
            text: 'Administración',
            checkPathAgainst: '/adminPermisos',
            requiredPermissions: ['Administración']
        },
    ];

    const checkUserPermissions = (itemPermissions) => {
        if (!itemPermissions || itemPermissions.length === 0) return true;
        if (!user || !user.permisos || !Array.isArray(user.permisos)) return false;
        return itemPermissions.some(permission => user.permisos.includes(permission));
    };

    return (
        <nav className={isSidebarOpen ? "sidebar" : "sidebar-2"}>
            {/* Logo y título - siempre presente pero con diferentes estilos */}
            <div className="sidebar-item selected">
                {isSidebarOpen ? (
                    // Vista expandida
                    <>
                        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center'}}>
                            <img src={logo} alt="Logo ADO" style={{ width: '140px', height: 'auto'}}/>
                        </div>
                        <div className="sidebar-item-header">
                            <span>Administrador de Procesos Financieros</span>
                        </div>
                    </>
                ) : (
                    // Vista colapsada - solo logo pequeño
                    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', paddingBottom: '10px' }}>
                        <img src={logo2} alt="Logo ADO" style={{ width: '40px', height: 'auto'}}/>
                    </div>
                )}
            </div>
            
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
                                        ? "submenu-item flex gap-2 items-center text-center"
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
                                    // ---- VISTA COLAPSADA ----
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