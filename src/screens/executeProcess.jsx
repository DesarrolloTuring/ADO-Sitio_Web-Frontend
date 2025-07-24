import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import React from 'react'; // Asegúrate de importar React
import { motion, AnimatePresence } from "framer-motion";
import Header from "../components/header";
import Sidebar from "../components/sidebar";
import { getJobs, getTablasExtraccion, getDimensiones, getFiltrosDimensiones, getAnios, getTipoExtraccionYCarga } from "../api/process";
import ModalMessage from "../components/modalMessage";
import ModalProgress from '../components/modalProgress';
import "../css/executeProcess.css";
import '../css/generalModulos.css';
import '../css/modal.css';
import { useProcess } from '../hooks/contextProcess';
import LoadingSpinner from '../components/loading';
import { useAuth } from '../context/AuthContext';
import { 
    FiPlay, 
    FiDatabase, 
    FiFilter, 
    FiCalendar, 
    FiSettings,
    FiChevronDown,
    FiChevronUp,
    FiClock,
    FiLayers
} from 'react-icons/fi';
import { useSystemStatus } from '../hooks/useSystemStatus';

// Mover FilterDropdown FUERA del componente principal y memoizarlo
const FilterDropdown = React.memo(({ 
    selectedFilters, 
    dimensionFilters, 
    onSelectFilter, 
    onSelectAll, 
    isOpen, 
    onToggle,
    disabled,
    selectedDimension,
    loadFilters,
    loadingCache,
    setIsFilterDropdownOpen
}) => {
    const filterDropdownRef = useRef(null);

    useEffect(() => {
        if (isOpen && selectedDimension && dimensionFilters.length === 0 && !loadingCache.current.filters.has(selectedDimension.nameDimension)) {
            console.log("🔄 Cargando filtros al abrir dropdown para:", selectedDimension.nameDimension);
            loadFilters(selectedDimension.nameDimension);
        }
    }, [isOpen, selectedDimension, dimensionFilters.length, loadFilters, loadingCache]);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (filterDropdownRef.current && !filterDropdownRef.current.contains(event.target)) {
                setIsFilterDropdownOpen(false);
            }
        };

        if (isOpen) {
            document.addEventListener('mousedown', handleClickOutside);
            return () => {
                document.removeEventListener('mousedown', handleClickOutside);
            };
        }
    }, [isOpen, setIsFilterDropdownOpen]);

    useEffect(() => {
        const handleEscapeKey = (event) => {
            if (event.key === 'Escape' && isOpen) {
                setIsFilterDropdownOpen(false);
            }
        };

        if (isOpen) {
            document.addEventListener('keydown', handleEscapeKey);
            return () => {
                document.removeEventListener('keydown', handleEscapeKey);
            };
        }
    }, [isOpen, setIsFilterDropdownOpen]);

    return (
        <div className="relative" ref={filterDropdownRef}>
            <button
                onClick={onToggle}
                disabled={disabled || !selectedDimension}
                className="w-full px-4 py-3 pl-10 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors duration-200 flex items-center justify-between disabled:bg-gray-50 disabled:cursor-not-allowed appearance-none cursor-pointer"
            >
                <FiFilter className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <span className="text-left truncate pl-6">
                    {!selectedDimension 
                        ? "Selecciona una dimensión primero"
                        : dimensionFilters.length === 0 
                        ? "Seleccionar filtros" 
                        : selectedFilters.length === 0 
                        ? "Seleccionar filtros" 
                        : selectedFilters.length === dimensionFilters.length
                        ? "Todos seleccionados"
                        : `${selectedFilters.length} seleccionados`
                    }
                </span>
                {isOpen ? 
                    <FiChevronUp className="w-4 h-4 text-gray-400 pointer-events-none" /> : 
                    <FiChevronDown className="w-4 h-4 text-gray-400 pointer-events-none" />
                }
            </button>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto"
                    >
                        <div className="p-2">
                            {dimensionFilters.length === 0 ? (
                                <div className="flex items-center justify-center p-4">
                                    <LoadingSpinner />
                                    <span className="ml-2 text-sm text-gray-500">Cargando filtros...</span>
                                </div>
                            ) : (
                                <>
                                    <label className="flex items-center p-2 hover:bg-gray-50 rounded cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={selectedFilters.length === dimensionFilters.length && dimensionFilters.length > 0}
                                            onChange={onSelectAll}
                                            className="w-4 h-4 accent-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                                        />
                                        <span className="ml-2 text-sm font-medium text-gray-900">Seleccionar todo</span>
                                    </label>
                                    <div className="border-t border-gray-100 mt-2 pt-2">
                                        {dimensionFilters.map((filter) => (
                                            <label key={filter.id} className="flex items-center p-2 hover:bg-gray-50 rounded cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    checked={selectedFilters.some(selected => selected.id === filter.id)}
                                                    onChange={() => onSelectFilter(filter)}
                                                    className="w-4 h-4 accent-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                                                />
                                                <span className="ml-2 text-sm text-gray-700">
                                                    {filter.description === "Transportes México" ? `${filter.id}_${filter.description}` : filter.description}
                                                </span>
                                            </label>
                                        ))}
                                    </div>
                                </>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
});

// Dar nombre al componente para debugging
FilterDropdown.displayName = 'FilterDropdown';

const ExecuteProcess = () => {
    // Estados principales
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [localMessage, setLocalMessage] = useState("");
    const [modalMessageOpen, setModalMessageOpen] = useState(false);
    const [isInitialLoading, setIsInitialLoading] = useState(true);
    const [isSecondaryLoading, setIsSecondaryLoading] = useState(false);
    
    // Estados de datos
    const [process, setProcess] = useState([]);
    const [tablasExtraccion, setTablasExtraccion] = useState([]);
    const [dimensions, setDimensions] = useState([]);
    const [dimensionFilters, setDimensionFilters] = useState([]);
    const [years, setYears] = useState([]);
    const [extractionOptions, setExtractionOptions] = useState([]);
    const [loadOptions, setLoadOptions] = useState([]);
    
    // Estados de selección
    const [selectedProcess, setSelectedProcess] = useState(null);
    const [selectedTable, setSelectedTable] = useState(null);
    const [selectedDimension, setSelectedDimension] = useState(null);
    const [selectedFilters, setSelectedFilters] = useState([]);
    const [extractionType, setExtractionType] = useState({ id: null, description: "Default" });
    const [loadType, setLoadType] = useState({ id: null, description: "" });
    const [year, setYear] = useState("");
    const [selectedPeriods, setSelectedPeriods] = useState([]);
    
    // Estados de UI
    const [isFilterDropdownOpen, setIsFilterDropdownOpen] = useState(false);
    
    // Control de carga optimizado
    const isInitialized = useRef(false);
    const loadingCache = useRef({
        processData: new Set(),
        dimensions: new Set(),
        filters: new Set()
    });
    const filterDropdownRef = useRef(null);

    const { user } = useAuth();
    const {
        ProcessInProgress,
        message,
        setMessage,
        modalOpenProgress,
        disabled,
        startProcess,
    } = useProcess();

    const { systemBusy } = useSystemStatus();

    // Memoizar períodos para evitar recreación
    const periods = useMemo(() => [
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
    ], []);

    // Función para manejar errores
    const handleError = useCallback((error, defaultMessage) => {
        const errorMsg = error?.error || defaultMessage;
        setLocalMessage(errorMsg);
        setModalMessageOpen(true);
    }, []);

    // Función única para inicializar todo
    const initializeApp = useCallback(async () => {
        if (isInitialized.current) return;
        
        console.log("🚀 Inicializando aplicación...");
        isInitialized.current = true;
        setIsInitialLoading(true);

        try {
            // Cargar datos básicos
            const [procesosRes, aniosRes] = await Promise.all([
                getJobs(),
                getAnios()
            ]);

            // Procesar años primero (independiente)
            if (aniosRes?.error) {
                handleError(aniosRes, "Error al cargar años");
                setYears([]);
            } else {
                const anios = aniosRes.anios || [];
                setYears(anios);
                if (anios.length > 0) {
                    setYear(anios[0].id);
                }
                console.log("✅ Años cargados:", anios.length);
            }

            // Procesar procesos
            if (procesosRes?.error) {
                handleError(procesosRes, "Error al cargar procesos");
                setProcess([]);
            } else {
                const procesos = procesosRes || [];
                setProcess(procesos);
                console.log("✅ Procesos cargados:", procesos.length);
                
                // Si hay procesos, cargar datos del primero
                if (procesos.length > 0) {
                    const firstProcess = procesos[0];
                    setSelectedProcess(firstProcess);
                    loadingCache.current.processData.add(firstProcess.id);
                    
                    try {
                        const [tablasRes, tiposRes] = await Promise.all([
                            getTablasExtraccion(firstProcess.id),
                            getTipoExtraccionYCarga(firstProcess.id)
                        ]);
                        
                        // Procesar tablas
                        if (tablasRes?.error) {
                            handleError(tablasRes, "Error al cargar tablas");
                            setTablasExtraccion([]);
                        } else {
                            const tablas = tablasRes || [];
                            setTablasExtraccion(tablas);
                            
                            // Seleccionar la primera tabla real (no "todas")
                            if (tablas.length > 0) {
                                const firstTable = tablas[0];
                                setSelectedTable(firstTable);
                                
                                // Cargar dimensiones para la primera tabla
                                console.log("📊 Cargando dimensiones iniciales para tabla:", firstTable.description);
                                loadingCache.current.dimensions.add(firstTable.id);
                                
                                try {
                                    const dimensiones = await getDimensiones(firstTable.id);
                                    if (!dimensiones?.error) {
                                        const dims = dimensiones || [];
                                        setDimensions(dims);
                                        if (dims.length > 0) {
                                            setSelectedDimension(dims[0]);
                                        }
                                        console.log("✅ Dimensiones iniciales cargadas:", dims.length);
                                    }
                                } catch (error) {
                                    console.error("Error cargando dimensiones iniciales:", error);
                                }
                            }
                            console.log("✅ Tablas cargadas:", tablas.length);
                        }
                        
                        // Procesar tipos
                        if (tiposRes?.error) {
                            handleError(tiposRes, "Error al cargar tipos");
                        } else {
                            setExtractionOptions(tiposRes.tipos || []);
                            setLoadOptions(tiposRes.tiposCarga || []);
                            if (tiposRes.tipos?.length > 0) setExtractionType(tiposRes.tipos[0]);
                            if (tiposRes.tiposCarga?.length > 0) setLoadType(tiposRes.tiposCarga[0]);
                            console.log("✅ Tipos cargados - Extracción:", tiposRes.tipos?.length, "Carga:", tiposRes.tiposCarga?.length);
                        }
                        
                    } catch (error) {
                        console.error("Error cargando datos del proceso:", error);
                        handleError(null, "Error al cargar datos del proceso");
                    }
                }
            }

            console.log("✅ Inicialización completada");
            
        } catch (error) {
            console.error("❌ Error en inicialización:", error);
            handleError(null, "Error inesperado al inicializar");
        } finally {
            // Delay mínimo para asegurar que se vea el loading
            setTimeout(() => {
                setIsInitialLoading(false);
            }, 500);
        }
    }, [handleError]);

    // useEffect único para inicialización
    useEffect(() => {
        initializeApp();
    }, [initializeApp]);

    // useEffect para mensajes
    useEffect(() => {
        if (message) {
            setLocalMessage(message);
            setModalMessageOpen(true);
        }
    }, [message]);

    // Funciones de carga específicas
    const loadProcessData = useCallback(async (processId) => {
        if (!processId || loadingCache.current.processData.has(processId)) return;
        
        console.log("📂 Cargando datos para proceso:", processId);
        loadingCache.current.processData.add(processId);
        setIsSecondaryLoading(true);

        try {
            const [tablasRes, tiposRes] = await Promise.all([
                getTablasExtraccion(processId),
                getTipoExtraccionYCarga(processId)
            ]);

            if (tablasRes?.error) {
                handleError(tablasRes, "Error al cargar tablas");
                setTablasExtraccion([]);
            } else {
                setTablasExtraccion(tablasRes || []);
                console.log("✅ Tablas del proceso cargadas");
            }

            if (tiposRes?.error) {
                handleError(tiposRes, "Error al cargar tipos");
            } else {
                setExtractionOptions(tiposRes.tipos || []);
                setLoadOptions(tiposRes.tiposCarga || []);
                if (tiposRes.tipos?.length > 0) setExtractionType(tiposRes.tipos[0]);
                if (tiposRes.tiposCarga?.length > 0) setLoadType(tiposRes.tiposCarga[0]);
                console.log("✅ Tipos del proceso cargados");
            }
        } catch (error) {
            handleError(null, "Error al cargar datos del proceso:", error);
        } finally {
            setIsSecondaryLoading(false);
        }
    }, [handleError]);

    const loadDimensions = useCallback(async (tableId) => {
        if (!tableId || tableId === "todas" || loadingCache.current.dimensions.has(tableId)) return;

        console.log("📊 Cargando dimensiones para tabla:", tableId);
        loadingCache.current.dimensions.add(tableId);

        try {
            const dimensiones = await getDimensiones(tableId);
            if (dimensiones?.error) {
                handleError(dimensiones, "Error al cargar dimensiones");
                setDimensions([]);
            } else {
                const dims = dimensiones || [];
                setDimensions(dims);
                if (dims.length > 0) {
                    setSelectedDimension(dims[0]);
                }
                console.log("✅ Dimensiones cargadas:", dims.length);
            }
        } catch (error) {
            console.error("Error cargando dimensiones:", error);
            setDimensions([]);
        }
    }, [handleError]);

    const loadFilters = useCallback(async (dimensionName) => {
        if (!dimensionName) return;

        // Verificar si ya está en cache
        const cacheKey = dimensionName;
        if (loadingCache.current.filters.has(cacheKey)) {
            console.log("📋 Filtros ya cargados desde cache para:", dimensionName);
            return;
        }

        console.log("🔍 Cargando filtros para dimensión:", dimensionName);
        
        // Marcar como cargando ANTES de hacer la llamada
        loadingCache.current.filters.add(cacheKey);
        
        // Limpiar filtros anteriores inmediatamente
        setDimensionFilters([]);
        setSelectedFilters([]);

        try {
            const filtros = await getFiltrosDimensiones(dimensionName);
            if (filtros?.error) {
                console.error("Error cargando filtros:", filtros.error);
                handleError(filtros, "Error al cargar filtros");
                setDimensionFilters([]);
                // Remover del cache si hay error
                loadingCache.current.filters.delete(cacheKey);
            } else {
                const filters = filtros || [];
                setDimensionFilters(filters);
                // Eliminar esta línea para que no se seleccione automáticamente el primer filtro
                // if (filters.length > 0) {
                //     setSelectedFilters([filters[0]]);
                // }
                console.log("✅ Filtros cargados:", filters.length);
            }
        } catch (error) {
            console.error("Error en loadFilters:", error);
            setDimensionFilters([]);
            setSelectedFilters([]);
            // Remover del cache si hay error
            loadingCache.current.filters.delete(cacheKey);
        }
    }, [handleError]); // Remover dimensionFilters.length de las dependencias

    // Handlers optimizados - SIN React.unstable_batchedUpdates que estaba causando problemas
    const handleProcessChange = useCallback((e) => {
        const selectedId = e.target.value;
        if (selectedId) {
            const selected = process.find(proc => proc.id.toString() === selectedId.toString());
            if (selected && selected.id !== selectedProcess?.id) {
                console.log("🔄 Cambiando proceso a:", selected.description);
                
                setSelectedProcess(selected);
                setSelectedTable(null);
                setSelectedDimension(null);
                setDimensions([]);
                setDimensionFilters([]);
                setSelectedFilters([]);
                setIsFilterDropdownOpen(false); // Cerrar dropdown
                
                loadProcessData(selected.id);
            }
        }
    }, [process, selectedProcess?.id, loadProcessData]);

    // Mejorar el handleTableChange para limpiar mejor el cache
    const handleTableChange = useCallback((e) => {
        const selectedId = e.target.value;
        console.log("🔄 Cambiando tabla a:", selectedId);
        
        setIsFilterDropdownOpen(false); // Cerrar dropdown
        
        if (selectedId === "todas") {
            setSelectedTable("todas");
            setSelectedDimension(null);
            setDimensions([]);
            setDimensionFilters([]);
            setSelectedFilters([]);
            return;
        }

        if (selectedId) {
            const selected = tablasExtraccion.find(tabla => tabla.id.toString() === selectedId.toString());
            if (selected && selected.id !== selectedTable?.id) {
                setSelectedTable(selected);
                setSelectedDimension(null);
                setDimensionFilters([]);
                setSelectedFilters([]);
                
                // Limpiar cache de dimensiones y filtros al cambiar tabla
                loadingCache.current.dimensions.delete(selected.id);
                loadingCache.current.filters.clear();
                
                loadDimensions(selected.id);
            }
        }
    }, [tablasExtraccion, selectedTable?.id, loadDimensions]);

    const handleDimensionChange = useCallback((e) => {
        const selectedId = e.target.value;
        if (selectedId) {
            const selected = dimensions.find(dimension => dimension.id.toString() === selectedId.toString());
            if (selected && selected.id !== selectedDimension?.id) {
                console.log("🔄 Cambiando dimensión a:", selected.description);
                
                setSelectedDimension(selected);
                setSelectedFilters([]);
                setDimensionFilters([]);
                
                // Cerrar dropdown si está abierto
                setIsFilterDropdownOpen(false);
                
                // IMPORTANTE: Limpiar cache para esta dimensión específica antes de cargar
                loadingCache.current.filters.delete(selected.nameDimension);
                
                // Cargar filtros con un pequeño delay para asegurar que el estado se haya limpiado
                setTimeout(() => {
                    loadFilters(selected.nameDimension);
                }, 100);
            }
        }
    }, [dimensions, selectedDimension?.id, loadFilters]);

    // Resto de handlers optimizados
    const handleExecute = useCallback(() => setIsModalOpen(true), []);
    
    const handleModalCloseMessage = useCallback(() => {
        setModalMessageOpen(false);
        setLocalMessage('');
        setMessage('');
    }, [setMessage]);

    const handleConfirm = useCallback(async () => {
        setIsModalOpen(false);

        if (!selectedProcess) {
            setLocalMessage("Tienes que seleccionar un proceso para realizar la ejecución.");
            setModalMessageOpen(true);
            return;
        }
        if (!selectedTable) {
            setLocalMessage("Tienes que seleccionar una tabla para realizar la ejecución.");
            setModalMessageOpen(true);
            return;
        }
        if (!extractionType) {
            setLocalMessage("Tienes que seleccionar un tipo de extracción para realizar la ejecución.");
            setModalMessageOpen(true);
            return;
        }
        if (!loadType) {
            setLocalMessage("Tienes que seleccionar un tipo de carga para realizar la ejecución.");
            setModalMessageOpen(true);
            return;
        }
        if (extractionType.description === "Año y periodo") {
            if (selectedPeriods.length === 0) {
                setLocalMessage("Tienes que seleccionar al menos un periodo para realizar la ejecución.");
                setModalMessageOpen(true);
                return;
            }
            if (!year) {
                setLocalMessage("Tienes que seleccionar un año para realizar la ejecución.");
                setModalMessageOpen(true);
                return;
            }
        }
        if (selectedDimension && selectedFilters.length === 0) {
            setLocalMessage("Tienes que seleccionar al menos un filtro por dimensión para realizar la ejecución.");
            setModalMessageOpen(true);
            return;
        }

        const data = {
            clientId: user.email,
            selectedProcess,
            selectedTable: selectedTable === "todas" ? tablasExtraccion : selectedTable,
            extractionType,
            loadType,
            selectedDimension,
            selectedFilters,
            selectedPeriods,
            year,
        };

        await startProcess(data);
    }, [user.email, selectedProcess, selectedTable, tablasExtraccion, extractionType, loadType, selectedDimension, selectedFilters, selectedPeriods, year, startProcess]);

    const toggleFilterDropdown = useCallback(() => {
        setIsFilterDropdownOpen(prev => !prev);
    }, []);

    const handleSelectAllFilters = useCallback(() => {
        if (selectedFilters.length === dimensionFilters.length) {
            setSelectedFilters([]);
        } else {
            setSelectedFilters([...dimensionFilters]);
        }
    }, [selectedFilters.length, dimensionFilters]);

    const handleSelectFilter = useCallback((filter) => {
        setSelectedFilters(prev => {
            const isSelected = prev.some(selectedFilter => selectedFilter.id === filter.id);
            if (isSelected) {
                return prev.filter(item => item.id !== filter.id);
            } else {
                return [...prev, filter];
            }
        });
    }, []);

    const handleExtractionTypeChange = useCallback((e) => {
        const selectedValue = e.target.value;
        const selectedOption = extractionOptions.find(option => option.description === selectedValue);
        
        setExtractionType(selectedOption);
        setIsFilterDropdownOpen(false); // Cerrar dropdown
        
        if (selectedValue === "Default") {
            setSelectedDimension(null);
            setSelectedFilters([]);
        }
        if (selectedValue !== "Año y periodo") {
            setYear("");
            setSelectedPeriods([]);
        }
    }, [extractionOptions]);

    const handleLoadTypeChange = useCallback((e) => {
        const selectedValue = e.target.value;
        const selectedOption = loadOptions.find(option => option.description === selectedValue);
        setLoadType(selectedOption);
        setIsFilterDropdownOpen(false); // Cerrar dropdown
    }, [loadOptions]);

    const handlePeriodChange = useCallback((period) => {
        setSelectedPeriods((prev) =>
            prev.includes(period.id)
                ? prev.filter((id) => id !== period.id)
                : [...prev, period.id]
        );
        setIsFilterDropdownOpen(false); // Cerrar dropdown
    }, []);

    // Valores calculados memoizados
    const hasProcesses = useMemo(() => process.length > 0, [process.length]);
    const hasTablas = useMemo(() => tablasExtraccion.length > 0, [tablasExtraccion.length]);
    const hasDimensions = useMemo(() => dimensions.length > 0, [dimensions.length]);
    const showFiltersSection = useMemo(() => 
        selectedProcess && selectedTable !== "todas" && extractionType.description !== 'Default',
        [selectedProcess, selectedTable, extractionType.description]
    );

    // Memoizar componentes UI para evitar re-renders innecesarios
    const Card = useMemo(() => ({ children, className = "", icon: Icon, title, subtitle }) => (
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
    ), []);

    const CustomSelect = useMemo(() => ({ value, onChange, options, placeholder, disabled, icon: Icon }) => (
        <div className="relative">
            <select
                value={value}
                onChange={onChange}
                disabled={disabled}
                className="w-full px-4 py-3 pl-10 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors duration-200 appearance-none cursor-pointer disabled:bg-gray-50 disabled:cursor-not-allowed"
            >
                <option value="" disabled>{placeholder}</option>
                {options.map((option) => (
                    <option key={option.value} value={option.value}>
                        {option.label}
                    </option>
                ))}
            </select>
            {Icon && <Icon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />}
            <FiChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
        </div>
    ), []);

    // Nuevo componente para Radio Button Group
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
                            value?.id === option.id
                                ? 'border-indigo-500 bg-indigo-50'
                                : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                        } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                        <input
                            type="radio"
                            name={name}
                            value={option.id}
                            checked={value?.id === option.id}
                            onChange={() => onChange(option)}
                            disabled={disabled}
                            className="w-4 h-4 accent-indigo-600 border-gray-300 focus:ring-indigo-500 flex-shrink-0"
                        />
                        <span className="ml-3 text-sm font-medium text-gray-900">
                            {option.description}
                        </span>
                    </label>
                ))}
            </div>
        </div>
    ), []);

    const PeriodCheckboxGroup = useMemo(() => ({ periods, selectedPeriods, onChange, disabled }) => (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-2">
            {periods.map((period) => (
                <label
                    key={period.id}
                    className={`flex items-center p-2 rounded-lg border cursor-pointer transition-all duration-200 text-xs ${
                        selectedPeriods.includes(period.id)
                            ? 'border-indigo-500 bg-indigo-50'
                            : 'border-gray-200 hover:border-gray-300'
                    } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                    <input
                        type="checkbox"
                        checked={selectedPeriods.includes(period.id)}
                        onChange={() => onChange(period)}
                        disabled={disabled}
                        className="w-3 h-3 accent-indigo-600 border-gray-300 rounded focus:ring-indigo-500 flex-shrink-0"
                    />
                    <span className="ml-2 text-xs font-medium text-gray-900 truncate">{period.name}</span>
                </label>
            ))}
        </div>
    ), []);

    // Loading screen con títulos
    if (isInitialLoading || systemBusy && !ProcessInProgress) {
        return (
            <div className="app-container bg-gray-50 min-h-screen">
                <Header />
                <div className="main-container flex">
                    <Sidebar />
                    <main className="main-content p-6">
                        <div className="max-w-7xl mx-auto">
                            <div className="mb-8">
                                <h1 className="text-3xl font-bold text-gray-900 mb-2">Ejecutar Procesos</h1>
                                <p className="text-gray-600">Configura y ejecuta procesos de extracción y carga de datos</p>
                            </div>
                            
                            <div className="flex flex-col items-center justify-center h-64">
                                <LoadingSpinner />
                                <p className="mt-4 text-gray-600">
                                    {isInitialLoading ? 'Cargando datos iniciales...' : 'Sistema ocupado, verificando estado...'}
                                </p>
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
                            <h1 className="text-3xl font-bold text-gray-900 mb-2">Ejecutar Procesos</h1>
                            <p className="text-gray-600">Configura y ejecuta procesos de extracción y carga de datos</p>
                        </div>

                        {/* Main Content Grid */}
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
                            {/* Process Selection */}
                            <Card 
                                title="Proceso" 
                                subtitle="Selecciona el proceso a ejecutar"
                                icon={FiSettings}
                            >
                                <div className="space-y-4">
                                    <CustomSelect
                                        value={selectedProcess ? selectedProcess.id : ""}
                                        onChange={handleProcessChange}
                                        options={hasProcesses ? process.map(p => ({ value: p.id, label: p.description })) : []}
                                        placeholder="Seleccionar proceso"
                                        disabled={disabled || ProcessInProgress}
                                        icon={FiSettings}
                                    />

                                    {selectedProcess && (
                                        <motion.div
                                            initial={{ opacity: 0, height: 0 }}
                                            animate={{ opacity: 1, height: "auto" }}
                                            className="space-y-4"
                                        >
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                                    Tabla de extracción
                                                </label>
                                                <CustomSelect
                                                    value={selectedTable ? selectedTable.id || "todas" : ""}
                                                    onChange={handleTableChange}
                                                    options={hasTablas ? [
                                                        { value: "todas", label: "Todas las tablas" },
                                                        ...tablasExtraccion.map(t => ({ value: t.id, label: t.description }))
                                                    ] : []}
                                                    placeholder="Seleccionar tabla"
                                                    disabled={disabled || ProcessInProgress}
                                                    icon={FiDatabase}
                                                />
                                            </div>

                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                                    Tipo de carga
                                                </label>
                                                {loadOptions.length > 0 ? (
                                                    <RadioButtonGroup
                                                        options={loadOptions}
                                                        value={loadType}
                                                        onChange={(option) => {
                                                            setLoadType(option);
                                                            setIsFilterDropdownOpen(false);
                                                        }}
                                                        name="loadType"
                                                        disabled={disabled || ProcessInProgress}
                                                    />
                                                ) : (
                                                    <div className="flex justify-center py-4">
                                                        {isSecondaryLoading ? <LoadingSpinner /> : <p className="text-gray-500 text-sm">No hay opciones disponibles</p>}
                                                    </div>
                                                )}
                                            </div>
                                        </motion.div>
                                    )}
                                </div>
                            </Card>

                            {/* Extraction Configuration */}
                            {selectedProcess && (
                                <Card 
                                    title="Extracción" 
                                    subtitle="Configura el tipo de extracción"
                                    icon={FiLayers}
                                >
                                    <div className="space-y-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Tipo de extracción
                                            </label>
                                            {extractionOptions.length > 0 ? (
                                                <RadioButtonGroup
                                                    options={extractionOptions}
                                                    value={extractionType}
                                                    onChange={(option) => {
                                                        setExtractionType(option);
                                                        setIsFilterDropdownOpen(false);
                                                        
                                                        if (option.description === "Default") {
                                                            setSelectedDimension(null);
                                                            setSelectedFilters([]);
                                                        }
                                                        if (option.description !== "Año y periodo") {
                                                            setYear("");
                                                            setSelectedPeriods([]);
                                                        }
                                                    }}
                                                    name="extractionType"
                                                    disabled={disabled || ProcessInProgress}
                                                />
                                            ) : (
                                                <div className="flex justify-center py-4">
                                                    {isSecondaryLoading ? <LoadingSpinner /> : <p className="text-gray-500 text-sm">No hay opciones disponibles</p>}
                                                </div>
                                            )}
                                        </div>

                                        <AnimatePresence>
                                            {extractionType.description === "Año y periodo" && (
                                                <motion.div
                                                    initial={{ opacity: 0, height: 0 }}
                                                    animate={{ opacity: 1, height: "auto" }}
                                                    exit={{ opacity: 0, height: 0 }}
                                                    className="space-y-4 pt-4 border-t border-gray-200"
                                                >
                                                    <div>
                                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                                            <FiCalendar className="inline w-4 h-4 mr-2" />
                                                            Año
                                                        </label>
                                                        <CustomSelect
                                                            value={year}
                                                            onChange={(e) => setYear(e.target.value)}
                                                            options={years.map(y => ({ value: y.id, label: y.id }))}
                                                            placeholder="Seleccionar año"
                                                            disabled={disabled || ProcessInProgress}
                                                            icon={FiCalendar}
                                                        />
                                                    </div>

                                                    <div>
                                                        <label className="block text-sm font-medium text-gray-700 mb-3">
                                                            <FiClock className="inline w-4 h-4 mr-2" />
                                                            Períodos
                                                        </label>
                                                        <PeriodCheckboxGroup
                                                            periods={periods}
                                                            selectedPeriods={selectedPeriods}
                                                            onChange={handlePeriodChange}
                                                            disabled={disabled || ProcessInProgress}
                                                        />
                                                    </div>
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </div>
                                </Card>
                            )}

                            {/* Filters - SIEMPRE VISIBLE */}
                            <Card 
                                title="Filtros" 
                                subtitle="Configura filtros avanzados"
                                icon={FiFilter}
                            >
                                <div className="space-y-4">
                                    {!showFiltersSection ? (
                                        <div className="text-center py-8 text-gray-500">
                                            <FiFilter className="w-12 h-12 mx-auto mb-3 opacity-50" />
                                            <p className="text-sm">
                                                Los filtros estarán disponibles cuando selecciones<br />
                                                un proceso, tabla y tipo de extracción válidos
                                            </p>
                                        </div>
                                    ) : (
                                        <div className="space-y-4">
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                                    Dimensiones
                                                </label>
                                                <CustomSelect
                                                    value={selectedDimension ? selectedDimension.id : ""}
                                                    onChange={handleDimensionChange}
                                                    options={hasDimensions ? dimensions.map(d => ({ value: d.id, label: d.description })) : []}
                                                    placeholder={hasDimensions ? "Seleccionar dimensión" : "No hay dimensiones"}
                                                    disabled={disabled || ProcessInProgress || !hasDimensions}
                                                />
                                            </div>

                                            {selectedDimension && (
                                                <div>
                                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                                        Filtros por dimensión
                                                    </label>
                                                    <FilterDropdown
                                                        selectedFilters={selectedFilters}
                                                        dimensionFilters={dimensionFilters}
                                                        onSelectFilter={handleSelectFilter}
                                                        onSelectAll={handleSelectAllFilters}
                                                        isOpen={isFilterDropdownOpen}
                                                        onToggle={toggleFilterDropdown}
                                                        disabled={disabled || ProcessInProgress}
                                                        selectedDimension={selectedDimension}
                                                        loadFilters={loadFilters}
                                                        loadingCache={loadingCache}
                                                        setIsFilterDropdownOpen={setIsFilterDropdownOpen}
                                                    />
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </Card>
                        </div>

                        {/* Action Button */}
                        {selectedTable && !ProcessInProgress && (
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="flex justify-center"
                            >
                                <button
                                    onClick={handleExecute}
                                    className="flex items-center gap-3 px-8 py-4 bg-purple-700 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-purple-400"
                                >
                                    <FiPlay className="w-5 h-5" />
                                    Ejecutar Proceso
                                </button>
                            </motion.div>
                        )}

                        {/* Status Indicator */}
                        {ProcessInProgress && (
                            <motion.div
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="fixed bottom-6 right-6 bg-white rounded-xl shadow-lg border border-gray-200 p-4 flex items-center gap-3"
                            >
                                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-indigo-600"></div>
                                <span className="text-sm font-medium text-gray-700">Proceso en ejecución...</span>
                            </motion.div>
                        )}
                    </div>

                    {/* Modals */}
                    <ModalMessage
                        message="Presiona <strong>Continuar</strong> para confirmar que deseas ejecutar el proceso."
                        textBtn1="Continuar"
                        textBtn2="Cancelar"
                        btn1={handleConfirm}
                        btn2={() => setIsModalOpen(false)}
                        isOpen={isModalOpen}
                        onClose={() => setIsModalOpen(false)}
                        allowBackgroundClose={true}
                    />
                    <ModalMessage
                        message={localMessage}
                        textBtn1="Aceptar"
                        btn1={handleModalCloseMessage}
                        isOpen={modalMessageOpen}
                        onClose={handleModalCloseMessage}
                        allowBackgroundClose={true}
                    />
                    <ModalProgress
                        title={'Proceso en ejecución...'}
                        isOpen={modalOpenProgress}
                    />
                </main>
            </div>
        </div>
    );
};

export default ExecuteProcess;