import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import '../css/generalModulos.css';
import '../css/sincronizacion.css';
import Header from "../components/header";
import Sidebar from "../components/sidebar";
import { obtenerFiltros, obtenerTipoTablas, obtenerTablas } from '../api/sincronizacion';
import ModalMessage from '../components/modalMessage';
import ModalProgress from '../components/modalProgress';
import { useSync } from '../hooks/contextSync';
import LoadingSpinner from '../components/loading';
import { useAuth } from '../context/AuthContext';
import { 
    FiDatabase, 
    FiRefreshCw, 
    FiFilter, 
    FiCalendar,
    FiChevronDown,
    FiChevronUp,
    FiSettings,
    FiPlay
} from 'react-icons/fi';
import { useSystemStatus } from '../hooks/useSystemStatus';

const Sincronizacion = () => {
    // Estados del componente
    const [selectionType, setSelectionType] = useState("default");
    const [syncType, setSyncType] = useState("diferencial");
    const [selectedTableType, setSelectedTableType] = useState("");
    const [selectedYear, setSelectedYear] = useState("");
    const [selectedPeriods, setSelectedPeriods] = useState([]);
    const [selectedBusinesses, setSelectedBusinesses] = useState([]);
    const [isBusinessDropdownOpen, setIsBusinessDropdownOpen] = useState(false);
    const [isPeriodDropdownOpen, setIsPeriodDropdownOpen] = useState(false);
    const [selectedTables, setSelectedTables] = useState([]);
    const [negocios, setNegocios] = useState([]);
    const [lineasFinancieras, setLineasFinancieras] = useState([]);
    const [indicadores, setIndicadores] = useState([]);
    const [selectedLineasFinancieras, setSelectedLineasFinancieras] = useState([]);
    const [selectedIndicadores, setSelectedIndicadores] = useState([]);
    const [isLineasFinancierasDropdownOpen, setIsLineasFinancierasDropdownOpen] = useState(false);
    const [isIndicadoresDropdownOpen, setIsIndicadoresDropdownOpen] = useState(false);
    const [modalOpen, setModalOpen] = useState(false);
    const [years, setYears] = useState([]);
    const [modalOpenMessage, setModalOpenMessage] = useState(false);
    const [localMessage, setLocalMessage] = useState('');
    const [loading, setLoading] = useState(false);
    const [typeTables, setTypeTables] = useState([]);
    const [listTables, setListTables] = useState([]);
    const [initialLoadComplete, setInitialLoadComplete] = useState(false);
    const { user } = useAuth();

    // Obtener estados y funciones del contexto de sincronización actualizado
    const {
        syncInProgress,
        message,
        setMessage,
        modalOpenProgress,
        disabled,
        startSync,
    } = useSync();

    // Función para cargar el primer tipo de tabla por defecto
    const cargarPrimerTipoTabla = async (tiposTablas) => {
        if (tiposTablas.length > 0) {
            const primerTipo = tiposTablas[0];
            setSelectedTableType(primerTipo);
            
            try {
                const data = await obtenerTablas(primerTipo.id);
                if (data.error) {
                    throw new Error(data.error);
                }
                setListTables(data);
                
                // Si es el tipo 310, cargar filtros y seleccionar valores por defecto
                if (primerTipo.id === 310) {
                    await cargarFiltrosYDefaults();
                }
            } catch (error) {
                console.error('Error al cargar las tablas:', error);
                setLocalMessage(error.message);
                setModalOpenMessage(true);
            }
        }
    };

    // Función para cargar filtros y establecer valores por defecto
    const cargarFiltrosYDefaults = async () => {
        try {
            const data = await obtenerFiltros();
            if (data.error) {
                throw new Error(data.error);
            }

            setNegocios(data.negociosDetalle || []);
            setLineasFinancieras(data.lineasFinancieras || []);
            setIndicadores(data.indicadores || []);
            setYears(data.anios || []);

            // Establecer valores por defecto
            // Seleccionar el año más reciente
            if (data.anios && data.anios.length > 0) {
                const añoMasReciente = data.anios.reduce((max, año) => año.id > max.id ? año : max);
                setSelectedYear(añoMasReciente.id);
            }

            // Seleccionar los primeros 3 periodos por defecto
            const periodosDefecto = periods.slice(0, 3);
            setSelectedPeriods(periodosDefecto);

        } catch (error) {
            console.error('Error al cargar los filtros:', error);
            setLocalMessage(error.message);
            setModalOpenMessage(true);
        }
    };

    useEffect(() => {
        const cargarTipoTablas = async () => {
            try {
                setLoading(true);
                const data = await obtenerTipoTablas();
                if (data.error) {
                    throw new Error(data.error);
                }
                console.log('Tipo de tablas:', data);
                setTypeTables(data);
                
                // Cargar el primer tipo de tabla por defecto
                await cargarPrimerTipoTabla(data);
                
            } catch (error) {
                console.error('Error al cargar los tipos de tablas:', error);
                setLocalMessage(error.message);
                setModalOpenMessage(true);
            } finally {
                setLoading(false);
                setInitialLoadComplete(true);
            }
        };
        cargarTipoTablas();
    }, []);

    // Efecto para cargar los filtros cuando se selecciona el tipo de tabla y el tipo de selección
    useEffect(() => {
        // Solo ejecutar si no es la carga inicial (ya se manejó en cargarPrimerTipoTabla)
        if (!initialLoadComplete) return;
        
        console.log('selectedTableType:', selectedTableType);
        if (selectedTableType && selectedTableType.id === 310 && selectionType === "custom") {
            cargarFiltrosYDefaults();
        }
    }, [selectedTableType, selectionType, initialLoadComplete]);

    // Efecto para gestionar el modal de mensaje cuando cambia el mensaje del contexto
    useEffect(() => {
        if (message) {
            setLocalMessage(message);
            setModalOpenMessage(true);
        }
    }, [message]);

    const toggleLineasFinancierasDropdown = () => {
        setIsLineasFinancierasDropdownOpen(!isLineasFinancierasDropdownOpen);
    };

    const handleSelectAllLineasFinancieras = () => {
        if (selectedLineasFinancieras.length === lineasFinancieras.length) {
            setSelectedLineasFinancieras([]);
        } else {
            setSelectedLineasFinancieras(lineasFinancieras);
        }
    };

    const handleSelectLineaFinanciera = (linea) => {
        setSelectedLineasFinancieras(prevSelected =>
            prevSelected.some(selected => selected.id === linea.id)
                ? prevSelected.filter(l => l.id !== linea.id)
                : [...prevSelected, linea]
        );
    };

    const getSelectedLineasFinancierasText = () => {
        if (selectedLineasFinancieras.length === 0) return "Seleccionar";
        if (selectedLineasFinancieras.length === lineasFinancieras.length) return "Todos seleccionados";
        let text = selectedLineasFinancieras.map(linea => linea.descripcion).join(", ");
        return text.length > 15 ? `${text.slice(0, 12)}… (${selectedLineasFinancieras.length})` : text;
    };

    const toggleIndicadoresDropdown = () => {
        setIsIndicadoresDropdownOpen(!isIndicadoresDropdownOpen);
    };

    const handleSelectAllIndicadores = () => {
        if (selectedIndicadores.length === indicadores.length) {
            setSelectedIndicadores([]);
        } else {
            setSelectedIndicadores(indicadores);
        }
    };

    const handleSelectIndicador = (indicador) => {
        setSelectedIndicadores(prevSelected =>
            prevSelected.some(selected => selected.id === indicador.id)
                ? prevSelected.filter(i => i.id !== indicador.id)
                : [...prevSelected, indicador]
        );
    };

    const getSelectedIndicadoresText = () => {
        if (selectedIndicadores.length === 0) return "Seleccionar";
        if (selectedIndicadores.length === indicadores.length) return "Todos seleccionados";
        let text = selectedIndicadores.map(indicador => indicador.descripcion).join(", ");
        return text.length > 15 ? `${text.slice(0, 12)}… (${selectedIndicadores.length})` : text;
    };


    const togglePeriodDropdown = () => {
        setIsPeriodDropdownOpen(!isPeriodDropdownOpen);
    };

    const handleSelectAllPeriods = () => {
        if (selectedPeriods.length === periods.length) {
            setSelectedPeriods([]);
        } else {
            setSelectedPeriods(periods);
        }
    };

    const handleSelectPeriod = (period) => {
        setSelectedPeriods(prevSelected =>
            prevSelected.some(selected => selected.id === period.id)
                ? prevSelected.filter(p => p.id !== period.id)
                : [...prevSelected, period]
        );
    };

    const getSelectedPeriodsText = () => {
        if (selectedPeriods.length === 0) return "Seleccionar";
        if (selectedPeriods.length === periods.length) return "Todos seleccionados";
        let text = selectedPeriods.map(period => period.name).join(", ");
        return text.length > 15 ? `${text.slice(0, 12)}… (${selectedPeriods.length})` : text;
    };

    const handleTableSelection = (table) => {
        setSelectedTables(prevSelected =>
            prevSelected.some(selectedTable => selectedTable.id === table.id)
                ? prevSelected.filter(t => t.id !== table.id)
                : [...prevSelected, table]
        );
    };

    const toggleBusinessDropdown = () => {
        setIsBusinessDropdownOpen(!isBusinessDropdownOpen);
    };

    const handleSelectAllBusinesses = () => {
        if (selectedBusinesses.length === negocios.length) {
            setSelectedBusinesses([]);
        } else {
            setSelectedBusinesses(negocios);
        }
    };

    const handleSelectBusiness = (business) => {
        setSelectedBusinesses(prevSelected =>
            prevSelected.some(selected => selected.id === business.id)
                ? prevSelected.filter(b => b.id !== business.id)
                : [...prevSelected, business]
        );
    };

    const getSelectedBusinessesText = () => {
        if (selectedBusinesses.length === 0) return "Seleccionar";
        if (selectedBusinesses.length === negocios.length) return "Todos seleccionados";
        let text = selectedBusinesses.map(business => business.descripcion).join(", ");
        return text.length > 15 ? `${text.slice(0, 12)}… (${selectedBusinesses.length})` : text;
    };

    const handleSelectionChange = (e) => {
        const selection = e.target.value;
        setSelectionType(selection);
    };

    const handleTableTypeChange = async (e) => {
        const selectedId = parseInt(e.target.value, 10);
        const selectedType = typeTables.find((tableType) => tableType.id === selectedId);
        setSelectedTableType(selectedType || null);
        setSelectedTables([]); // Limpiar las tablas seleccionadas
        setListTables([]); // Limpiar las tablas cargadas previamente

        if (selectedType) {
            try {
                setLoading(true);
                const data = await obtenerTablas(selectedId);

                if (data.error) {
                    throw new Error(data.error);
                }

                console.log(`Tablas obtenidas para el tipo ${selectedType.descripcion}:`, data);
                setListTables(data); // Guardar las tablas obtenidas en listTables
            } catch (error) {
                console.error('Error al cargar las tablas:', error);
                setLocalMessage(error.message);
                setModalOpenMessage(true);
            } finally {
                setLoading(false);
            }
        }
    };

    const handleSyncTypeChange = (e) => {
        setSyncType(e.target.value);
    };

    const splitIntoColumns = (array) => {
        const midpoint = Math.ceil(array.length / 2);
        return {
            column1: array.slice(0, midpoint),
            column2: array.slice(midpoint)
        };
    };

    const getSelectedTables = () => {
        return splitIntoColumns(listTables);
    };

    const handleSyncClick = () => {
        setModalOpen(true);
    };

    const handleModalClose = () => {
        setModalOpen(false);
    };

    const handleModalCloseMessage = () => {
        setModalOpenMessage(false);
        setLocalMessage('');
        setMessage('');
    };

    // Actualizado para usar el contexto nuevo
    const handleConfirmSync = async () => {

        if (selectedTableType.id === 310 && selectionType === "custom" && (!selectedYear || selectedPeriods.length === 0)) {
            setModalOpenMessage(true);
            setLocalMessage('Tienes que seleccionar un año y al menos un periodo para realizar la sincronización.');
            setModalOpen(false);
            return;
        }
        if (selectionType === "custom" && selectedTables.length === 0) {
            setModalOpenMessage(true);
            setLocalMessage('Tienes que seleccionar al menos una tabla para sincronización personalizada.');
            setModalOpen(false);
            return;
        }
        // Ordenar tablas por "orden"
        const orderedTables = [...selectedTables].sort((a, b) => a.orden - b.orden);

        // Ordenar periodos por "id"
        const orderedPeriods = [...selectedPeriods].sort((a, b) => a.id - b.id);

        // Ordenar negocios por "orden" si existen
        const orderedBusinesses = selectedBusinesses.length > 0
            ? [...selectedBusinesses].sort((a, b) => a.orden - b.orden)
            : [];

        // Ordenar líneas financieras por "orden" si existen
        const orderedLineasFinancieras = selectedLineasFinancieras.length > 0
            ? [...selectedLineasFinancieras].sort((a, b) => a.orden - b.orden)
            : [];

        // Ordenar indicadores por "orden" si existen
        const orderedIndicadores = selectedIndicadores.length > 0
            ? [...selectedIndicadores].sort((a, b) => a.orden - b.orden)
            : [];

        const syncParams = {
            clientId: user.email,
            tableType: selectedTableType,
            selectionType,
            syncType,
            selectedTables: selectionType === 'custom' ? orderedTables : listTables,
            filters: selectedTableType.id === 310 && selectionType === 'custom' ? JSON.stringify({
                year: selectedYear,
                periods: orderedPeriods,
                businesses: orderedBusinesses,
                lineasFinancieras: orderedLineasFinancieras,
                indicadores: orderedIndicadores
            }) : null
        };

        // Mostrar los parámetros ordenados en la consola
        console.log("Parámetros a enviar:", syncParams);


        // Enviar los parámetros a startSync
        await startSync(syncParams);
        setModalOpen(false);
    };

    // Define tables
    const periods = [
        { id: 1, name: "Enero" },
        { id: 2, name: "Febrero" },
        { id: 3, name: "Marzo" },
        { id: 4, name: "Abril" },
        { id: 5, name: "Mayo" },
        { id: 6, name: "Junio" },
        { id: 7, name: "Julio" },
        { id: 8, name: "Agosto" },
        { id: 9, name: "Septiembre" },
        { id: 10, name: "Octubre" },
        { id: 11, name: "Noviembre" },
        { id: 12, name: "Diciembre" }
    ];

    const { column1, column2 } = getSelectedTables();

    // Card component similar to ExecuteProcess
    const Card = ({ children, className = "", icon: Icon, title, subtitle }) => (
        <div className={`bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-all duration-200 ${className}`}>
            {(title || Icon) && (
                <div className="flex items-center gap-3 mb-4 pb-3 border-b border-gray-100">
                    {Icon && <Icon className="w-5 h-5 text-indigo-600" />}
                    <div>
                        {title && <h3 className="text-lg font-semibold text-gray-900">{title}</h3>}
                        {subtitle && <p className="text-sm text-gray-500">{subtitle}</p>}
                    </div>
                </div>
            )}
            {children}
        </div>
    );

    // CustomSelect component
    const CustomSelect = ({ value, onChange, options, placeholder, disabled, icon: Icon }) => (
        <div className="relative">
            <select
                value={value}
                onChange={onChange}
                disabled={disabled}
                className="w-full px-4 py-3 pl-10 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors duration-200 appearance-none cursor-pointer disabled:bg-gray-50 disabled:cursor-not-allowed"
            >
                <option value="" disabled>{placeholder}</option>
                {options.map((option) => (
                    <option key={option.id} value={option.id}>
                        {option.descripcion}
                    </option>
                ))}
            </select>
            {Icon && <Icon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />}
            <FiChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
        </div>
    );

    // Nuevo componente para Radio Button Group (igual que en executeProcess)
    const RadioButtonGroup = useMemo(() => ({ options, value, onChange, name, disabled, title }) => (
        <div className="space-y-3">
            {title && (
                <label className="block text-sm font-medium text-gray-700">
                    {title}
                </label>
            )}
            <div className="space-y-2">
                {options.map((option) => (
                    <label
                        key={option.id}
                        className={`flex items-center p-3 rounded-lg border cursor-pointer transition-all duration-200 ${
                            value === option.id
                                ? 'border-indigo-500 bg-indigo-50'
                                : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                        } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                        <input
                            type="radio"
                            name={name}
                            value={option.id}
                            checked={value === option.id}
                            onChange={() => onChange(option.id)}
                            disabled={disabled}
                            className="w-4 h-4 accent-indigo-600 border-gray-300 focus:ring-indigo-500 flex-shrink-0"
                        />
                        <span className="ml-3 text-sm font-medium text-gray-900">
                            {option.label}
                        </span>
                    </label>
                ))}
            </div>
        </div>
    ), []);

    const { systemBusy } = useSystemStatus();

    if (systemBusy && !syncInProgress) {
        return (
            <div className="app-container bg-gray-50 min-h-screen">
                <Header />
                <div className="main-container flex">
                    <Sidebar />
                    <main className="main-content p-6">
                        <div className="max-w-7xl mx-auto">
                            <div className="mb-8">
                                <h1 className="text-3xl font-bold text-gray-900 mb-2">Sincronización</h1>
                                <p className="text-gray-600">Sistema de sincronización de datos</p>
                            </div>
                            
                            <div className="flex flex-col items-center justify-center h-64">
                                <LoadingSpinner />
                                <p className="mt-4 text-gray-600">Sistema ocupado, verificando estado...</p>
                            </div>
                        </div>
                    </main>
                </div>
            </div>
        );
    }

    return (
        <div className="app-container bg-gray-50 min-h-screen">
            <Header />
            <div className="main-container flex">
                <Sidebar />
                <main className="main-content p-6">
                    <div className="max-w-7xl mx-auto">
                        {/* Header Section */}
                        <div className="mb-8">
                            <h1 className="text-3xl font-bold text-gray-900 mb-2">Sincronización de Datos</h1>
                            <p className="text-gray-600">Configura y ejecuta procesos de sincronización con el servidor</p>
                        </div>

                        {/* Main Content Grid */}
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
                            {/* Configuration */}
                            <Card 
                                title="Configuración" 
                                subtitle="Selecciona el tipo de sincronización"
                                icon={FiSettings}
                            >
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-3">
                                            Tipo de tabla
                                        </label>
                                        <CustomSelect
                                            value={selectedTableType?.id || ""}
                                            onChange={(e) => handleTableTypeChange(e)}
                                            options={typeTables}
                                            placeholder="Seleccionar tipo"
                                            disabled={disabled || syncInProgress}
                                            icon={FiDatabase}
                                        />
                                    </div>

                                    <div>
                                        <RadioButtonGroup
                                            options={[
                                                { id: "default", label: "Default" },
                                                { id: "custom", label: "Personalizada" }
                                            ]}
                                            value={selectionType}
                                            onChange={(value) => setSelectionType(value)}
                                            name="selectionType"
                                            disabled={disabled || syncInProgress}
                                            title="Tipo de selección"
                                        />
                                    </div>

                                    <div>
                                        <RadioButtonGroup
                                            options={[
                                                { id: "diferencial", label: "Diferencial" },
                                                { id: "completa", label: "Completa" }
                                            ]}
                                            value={syncType}
                                            onChange={(value) => setSyncType(value)}
                                            name="syncType"
                                            disabled={disabled || syncInProgress}
                                            title="Tipo de sincronización"
                                        />
                                    </div>
                                </div>
                            </Card>

                            {/* Filters - when needed */}
                            {/* {selectedTableType?.id === 310 && selectionType === "custom" && (
                                <Card 
                                    title="Filtros" 
                                    subtitle="Configura filtros específicos"
                                    icon={FiFilter}
                                >
                                </Card>
                            )} */}

                            {/* Tables Selection */}
                            {selectedTableType && (
                                <Card 
                                    title="Tablas" 
                                    subtitle="Selecciona las tablas a sincronizar"
                                    icon={FiDatabase}
                                    className="lg:col-span-2"
                                >
                                    {loading ? (
                                        <div className="flex justify-center py-8">
                                            <LoadingSpinner />
                                        </div>
                                    ) : (
                                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 max-h-96 overflow-y-auto">
                                            {listTables.map((table) => (
                                                <label 
                                                    key={table.id} 
                                                    className="flex items-center p-3 rounded-lg border hover:bg-gray-50 cursor-pointer transition-colors duration-200"
                                                >
                                                    {selectionType === "custom" ? (
                                                        <input
                                                            type="checkbox"
                                                            checked={selectedTables.some(selectedTable => selectedTable.id === table.id)}
                                                            onChange={() => handleTableSelection(table)}
                                                            disabled={disabled || syncInProgress}
                                                            className="w-4 h-4 accent-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                                                        />
                                                    ) : (
                                                        <div className="w-4 h-4 bg-indigo-600 rounded flex items-center justify-center">
                                                            <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                                                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                                            </svg>
                                                        </div>
                                                    )}
                                                    <span className="ml-3 text-sm text-gray-900">{table.descripcion || table.name}</span>
                                                </label>
                                            ))}
                                        </div>
                                    )}
                                </Card>
                            )}
                        </div>

                        {/* Action Button */}
                        {selectedTableType && !syncInProgress && (
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="flex justify-center"
                            >
                                <button
                                    onClick={() => setModalOpen(true)}
                                    className="flex items-center gap-3 px-8 py-4 bg-purple-700 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-purple-400"
                                    disabled={disabled}
                                >
                                    <FiRefreshCw className="w-5 h-5" />
                                    Iniciar Sincronización
                                </button>
                            </motion.div>
                        )}

                        {/* Status Indicator */}
                        {syncInProgress && (
                            <motion.div
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="fixed bottom-6 right-6 bg-white rounded-xl shadow-lg border border-gray-200 p-4 flex items-center gap-3"
                            >
                                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-indigo-600"></div>
                                <span className="text-sm font-medium text-gray-700">Sincronización en progreso...</span>
                            </motion.div>
                        )}
                    </div>

                    {/* Existing modals */}
                    <ModalProgress
                        title={'Sincronización en curso...'}
                        isOpen={modalOpenProgress}
                    />
                    <ModalMessage
                        isOpen={modalOpen}
                        onClose={handleModalClose}
                        message="Presiona <strong>Continuar</strong> para confirmar que deseas realizar la sincronización."
                        textBtn1="Continuar"
                        textBtn2="Cancelar"
                        btn1={handleConfirmSync}
                        btn2={handleModalClose}
                        allowBackgroundClose={true}
                    />
                    <ModalMessage
                        isOpen={modalOpenMessage}
                        onClose={handleModalCloseMessage}
                        message={localMessage}
                        textBtn1="Aceptar"
                        btn1={handleModalCloseMessage}
                        allowBackgroundClose={true}
                    />
                </main>
            </div>
        </div>
    );
};

export default Sincronizacion;