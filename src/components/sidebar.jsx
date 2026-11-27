import { useNavigate, useLocation } from 'react-router-dom';
import '../css/sidebar.css';
import { useSidebar } from '../hooks/sidebarContext';
import { useSync } from '../hooks/contextSync';
import { useProcess } from '../hooks/contextProcess';
import { useSystemStatus } from '../hooks/useSystemStatus';
import { useAuth } from '../context/AuthContext';
import { 
    Play, 
    CloudUpload, 
    Settings, 
    Database, 
    FileText,
    Shield,
    FileUp,
    FilePenLine
} from "lucide-react";
import logo from '/mobility_ado.png';
import logo2 from '/logo2.png';

// Carga de datos y Edición de datos: poner en false para ocultarlos del menú (las rutas siguen existiendo).
const MOSTRAR_CARGA_Y_EDICION = true;

const Sidebar = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { isSidebarOpen } = useSidebar();
    const { syncInProgress } = useSync();
    const { ProcessInProgress } = useProcess();
    const { processInProgress } = useSystemStatus();
    const { user } = useAuth();

    const navigateTo = (path) => {
        // Lógica de bloqueo específica según requerimientos
        
        // Bloquear sincronización, administración y variables durante procesos
        if ((processInProgress || ProcessInProgress) && 
            (path === '/sincronizacion' || path === '/administradorCatalogos' || path === '/adminVariables')) {
            return;
        }
        
        // Bloquear editor de registros y ejecución de procesos durante sincronización
        if (syncInProgress && 
            (path === '/executeStoreProcedure' || path === '/editorDeRegistros'|| path === '/adminVariables')) {
            return;
        }
        
        navigate(path);
    };

    const menuItems = [
        {
            pathString: '/executeStoreProcedure',
            icon: Play,
            text: 'Ejecutar procesos',
            checkPathAgainst: '/executeStoreProcedure',
            // Usar el estado combinado de useSync que incluye el estado temporal
            disabledCondition: syncInProgress,
            requiredPermissions: ['Ejecutar_Procesos']
        },
        {
            pathString: '/sincronizacion',
            icon: CloudUpload,
            text: 'Sincronización',
            checkPathAgainst: '/sincronizacion',
            // Bloquear solo durante procesos de extracción (correcto según reglas de negocio)
            disabledCondition: processInProgress || ProcessInProgress,
            requiredPermissions: ['Sincronizar']
        },
        ...(MOSTRAR_CARGA_Y_EDICION ? [{
            pathString: '/cargaDatos',
            icon: FileUp,
            text: 'Carga de datos',
            checkPathAgainst: '/cargaDatos',
            requiredPermissions: ['Cargar_Datos']
        }] : []),
        ...(MOSTRAR_CARGA_Y_EDICION ? [{
            pathString: '/edicionDatos',
            icon: FilePenLine,
            text: 'Edición de datos',
            checkPathAgainst: '/edicionDatos',
            requiredPermissions: ['Editar_Datos']
        }] : []),
        {
            pathString: '/adminVariables',
            icon: Settings,
            text: 'Admin. variables',
            checkPathAgainst: '/adminVariables',
            // Bloquear solo durante procesos de extracción (correcto según reglas de negocio)
            disabledCondition: processInProgress || ProcessInProgress || syncInProgress,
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
        {
            pathString: '/administradorCatalogos',
            icon: Database,
            text: 'Admin. catálogos',
            checkPathAgainst: '/administradorCatalogos',
            disabledCondition: ProcessInProgress,
            requiredPermissions: ['Agregar_Catalogos', 'Editar_Catalogos', 'Eliminar_Catalogos']
        },
        {
            pathString: '/registroLogs',
            icon: FileText,
            text: 'Logs',
            checkPathAgainst: '/registroLogs',
            requiredPermissions: ['Ver_Logs']
        },
        {
            pathString: '/adminPermisos',
            icon: Shield,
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