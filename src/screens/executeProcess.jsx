import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from "framer-motion";
import Header from "../components/header";
import Sidebar from "../components/sidebar";
import { getJobs, getTablasExtraccion, getDimensiones, getFiltrosDimensiones, getAnios, getTipoExtraccionYCarga } from "../api/process";
import ModalMessage from "../components/modalMessage";
import ModalProgress from '../components/modalProgress';
import "../css/executeProcess.css";
import '../css/generalModulos.css';
import '../css/modal.css';
import imgFlecha from '../assets/images/flecha-abajo.png';
import imgAdd from "../assets/images/add.png"
import imgMenos from "../assets/images/menos.png";
import { useProcess } from '../hooks/contextProcess';
import LoadingSpinner from '../components/loading';
import { useAuth } from '../context/AuthContext';

const ExecuteProcess = () => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [localMessage, setLocalMessage] = useState("");
    const [modalMessageOpen, setModalMessageOpen] = useState(false);
    const [process, setProcess] = useState([]);
    const [tablasExtraccion, setTablasExtraccion] = useState([]);
    const [dimensions, setDimensions] = useState([]);
    const [extractionType, setExtractionType] = useState({ id: null, description: "Default" });
    const [loadType, setLoadType] = useState({ id: null, description: "" });
    const [year, setYear] = useState("");
    const [years, setYears] = useState([]);
    const [selectedPeriods, setSelectedPeriods] = useState([]);
    const [dimensionFilters, setDimensionFilters] = useState([]);
    const [showFilters, setShowFilters] = useState(false);
    const [selectedProcess, setSelectedProcess] = useState(null);
    const [selectedTable, setSelectedTable] = useState(null);
    const [selectedDimension, setSelectedDimension] = useState(null);
    const [isFilterDropdownOpen, setIsFilterDropdownOpen] = useState(false);
    const [selectedFilters, setSelectedFilters] = useState([]);
    const [extractionOptions, setExtractionOptions] = useState([]); // Opciones de tipo de extracción
    const [loadOptions, setLoadOptions] = useState([]);
    const [isLoading, setIsLoading] = useState(false);

    const { user } = useAuth();

    const {
        ProcessInProgress,
        message,
        setMessage,
        modalOpenProgress,
        disabled,
        startProcess,
    } = useProcess();

    const handleExecute = () => {
        setIsModalOpen(true);
    };

    const handleModalCloseMessage = () => {
        setModalMessageOpen(false);
        setLocalMessage('');
        setMessage('');
    };

    useEffect(() => {
        const fetchJobs = async () => {
            try {
                const procesos = await getJobs();

                if (procesos.error) {
                    setLocalMessage(procesos.error);
                    setModalMessageOpen(true);
                    setProcess([]);
                } else {
                    setProcess(procesos || []);
                }
                const aniosResponse = await getAnios();
                console.log("estos son los años:", aniosResponse);
                if (aniosResponse.error) {
                    setLocalMessage(aniosResponse.error);
                    setModalMessageOpen(true);
                    setYears([]);
                } else {
                    setYears(aniosResponse.anios || []);
                }
            } catch (error) {
                console.error("Error al obtener procesos", error);
                setLocalMessage("Error inesperado al obtener los procesos.");
                setModalMessageOpen(true);
                setProcess([]);
            }
        };

        if (!ProcessInProgress) {
            fetchJobs();
        }
    }, [ProcessInProgress]);


    useEffect(() => {
        if (!selectedProcess) return;

        const fetchTablasExtraccion = async () => {
            try {
                setIsLoading(true);
                console.log("Fetching tables for process:", selectedProcess.id);
                const tablas = await getTablasExtraccion(selectedProcess.id);
                if (tablas.error) {
                    setLocalMessage(tablas.error);
                    setModalMessageOpen(true);
                    setTablasExtraccion([]);
                } else {
                    setTablasExtraccion(tablas || []);
                }
            } catch (error) {
                console.error("Error al obtener tablas de extracción", error);
                setTablasExtraccion([]);
            } finally {
                setIsLoading(false);
            }
        };
        fetchTablasExtraccion();

    }, [selectedProcess]);

    useEffect(() => {
        if (!selectedProcess) return;

        const fetchTipoExtraccionYCarga = async () => {
            try {
                console.log("Fetching extraction and load types for process:", selectedProcess.id);
                const tipos = await getTipoExtraccionYCarga(selectedProcess.id);
                console.log("Tipos de extracción y carga:", tipos);

                if (tipos.error) {
                    setLocalMessage(tipos.error);
                    setModalMessageOpen(true);
                } else {
                    setExtractionOptions(tipos.tipos || []);
                    // Guardar tipos de extracción
                    setLoadOptions(tipos.tiposCarga || []); // Guardar tipos de carga
                    setExtractionType(tipos.tipos[0]); // Establecer el primer tipo de extracción como predeterminado
                    setLoadType(tipos.tiposCarga[0]); // Establecer el primer tipo de carga como predeterminado
                }
            } catch (error) {
                console.error("Error al obtener tipos de extracción y carga", error);
            }
        };

        fetchTipoExtraccionYCarga();
    }, [selectedProcess]);

    useEffect(() => {
        const fetchAllData = async () => {
            setIsLoading(true);
            try {
                // Procesos
                const procesos = await getJobs();
                if (procesos.error) {
                    setLocalMessage(procesos.error);
                    setModalMessageOpen(true);
                    setProcess([]);
                    setIsLoading(false);
                    return;
                }
                setProcess(procesos || []);
                const firstProcess = procesos[0];
                setSelectedProcess(firstProcess);

                // Tablas
                const tablas = await getTablasExtraccion(firstProcess.id);
                if (tablas.error) {
                    setLocalMessage(tablas.error);
                    setModalMessageOpen(true);
                    setTablasExtraccion([]);
                    setIsLoading(false);
                    return;
                }
                setTablasExtraccion(tablas || []);
                setSelectedTable(tablas[0] || "todas");

                // Tipos de extracción y carga
                const tipos = await getTipoExtraccionYCarga(firstProcess.id);
                if (tipos.error) {
                    setLocalMessage(tipos.error);
                    setModalMessageOpen(true);
                } else {
                    setExtractionOptions(tipos.tipos || []);
                    setLoadOptions(tipos.tiposCarga || []);
                    setExtractionType(tipos.tipos[0]);
                    setLoadType(tipos.tiposCarga[0]);
                }

                // Años
                const aniosResponse = await getAnios();
                if (aniosResponse.error) {
                    setLocalMessage(aniosResponse.error);
                    setModalMessageOpen(true);
                    setYears([]);
                } else {
                    setYears(aniosResponse.anios || []);
                    setYear(aniosResponse.anios?.[0]?.id || "");
                }
            } catch (error) {
                setLocalMessage("Error inesperado al cargar los datos.");
                setModalMessageOpen(true);
            } finally {
                setIsLoading(false);
            }
        };

        fetchAllData();
    }, []);

    // Cuando cambia la tabla seleccionada, cargar dimensiones
    useEffect(() => {
        if (!selectedTable || selectedTable === "todas") {
            setDimensions([]);
            setDimensionFilters([]);
            setSelectedDimension(null);
            setSelectedFilters([]);
            return;
        }
        const fetchDimensions = async () => {
            setIsLoading(true);
            try {
                const dimensiones = await getDimensiones(selectedTable.id);
                console.log("Dimensiones obtenidas:", dimensiones);
                if (dimensiones.error) {
                    setLocalMessage(dimensiones.error);
                    setModalMessageOpen(true);
                    setDimensions([]);
                } else {
                    setDimensions(dimensiones);
                    setSelectedDimension(dimensiones[0] || null);
                }
            } catch (error) {
                console.error("Error al obtener dimensiones", error);
                setDimensions([]);
            } finally {
                setIsLoading(false);
            }
        };
        fetchDimensions();
    }, [selectedTable]);

    // Cuando cambia la dimensión seleccionada, cargar filtros
    useEffect(() => {
        if (!selectedDimension) {
            setDimensionFilters([]);
            setSelectedFilters([]);
            return;
        }
        const fetchDimensionFilters = async () => {
            setIsLoading(true);
            try {
                const filtros = await getFiltrosDimensiones(selectedDimension.nameDimension);
                if (filtros.error) {
                    setLocalMessage(filtros.error);
                    setModalMessageOpen(true);
                    setDimensionFilters([]);
                } else {
                    setDimensionFilters(filtros);
                    setSelectedFilters(filtros.length > 0 ? [filtros[0]] : []);
                }
            } catch (error) {
                setDimensionFilters([]);
            } finally {
                setIsLoading(false);
            }
        };
        fetchDimensionFilters();
    }, [selectedDimension]);

    const handleConfirm = async () => {
        setIsModalOpen(false);
        console.log("Ejecutando acción...");
        console.log("Proceso seleccionado:", selectedProcess);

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
        if (selectedDimension) {
            if (selectedFilters.length === 0) {
                setLocalMessage("Tienes que seleccionar al menos un filtro por dimensión para realizar la ejecución.");
                setModalMessageOpen(true);
                return;
            }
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

        console.log("Datos a enviar:", data);
        await startProcess(data);
    };

    useEffect(() => {
        if (message) {
            setLocalMessage(message);
            setModalMessageOpen(true);
        }
    }, [message]);

    const handleProcessChange = (e) => {
        const selectedId = e.target.value;
        if (selectedId) {
            const selected = process.find(proc => proc.id.toString() === selectedId.toString());
            console.log("Proceso seleccionado:", selected);
            setSelectedProcess(selected || null);
        } else {
            setSelectedProcess(null);
        }
    };

    const handleTableChange = (e) => {
        const selectedId = e.target.value;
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
            console.log("Tabla seleccionada:", selected);

            if (selected) {
                setSelectedTable(selected);
                console.log("ID de la tabla guardada:", selected.id);
                console.log("Objeto de tabla completo:", selected);
            } else {
                console.error("No se encontró la tabla con ID:", selectedId);
                setSelectedTable(null);
            }
        } else {
            setSelectedTable(null);
        }
    };

    const handleDimensionChange = (e) => {
        const selectedId = e.target.value;
        if (selectedId) {
            const selected = dimensions.find(dimension => dimension.id.toString() === selectedId.toString());
            console.log("Dimensión seleccionada:", selected);
            setSelectedDimension(selected || null);
        } else {
            setSelectedDimension(null);
        }
    };

    const toggleFilterDropdown = () => {
        setIsFilterDropdownOpen(!isFilterDropdownOpen);
    };

    const handleSelectAllFilters = () => {
        if (selectedFilters.length === dimensionFilters.length) {
            setSelectedFilters([]);
        } else {
            setSelectedFilters([...dimensionFilters]);
        }
    };

    const handleSelectFilter = (filter) => {
        const isSelected = selectedFilters.some(selectedFilter => selectedFilter.id === filter.id);

        if (isSelected) {
            setSelectedFilters(prev => prev.filter(item => item.id !== filter.id));
        } else {
            setSelectedFilters(prev => [...prev, filter]);
        }
    };

    const getSelectedFiltersText = () => {
        if (selectedFilters.length === 0) return "Seleccionar";

        if (selectedFilters.length === dimensionFilters.length) {
            return "Todos seleccionados";
        }

        const selectedDescriptions = selectedFilters.map(filter => filter.description);

        let text = selectedDescriptions.join(", ");
        return text.length > 25
            ? `${text.slice(0, 22)}… (${selectedFilters.length})`
            : text;
    };

    // Modificar los manejadores para almacenar el objeto completo
    const handleExtractionTypeChange = (type) => {
        const selectedOption = extractionOptions.find(option => option.description === type);
        setExtractionType(selectedOption); // Guardar el objeto completo
        console.log("Tipo de extracción seleccionado:", selectedOption);

        if (type === "Default") {
            setSelectedDimension(null);
            setSelectedFilters([]);
        }

        if (type !== "Año y periodo") {
            setYear(""); // Limpiar el año seleccionado
            setSelectedPeriods([]); // Limpiar los periodos seleccionados
        }
    };

    const handleLoadTypeChange = (type) => {
        const selectedOption = loadOptions.find(option => option.description === type);
        setLoadType(selectedOption); // Guardar el objeto completo
        console.log("Tipo de carga seleccionado:", selectedOption);
    };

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

    const handlePeriodChange = (period) => {
        setSelectedPeriods((prev) =>
            prev.includes(period.id)
                ? prev.filter((id) => id !== period.id)
                : [...prev, period.id]
        );
    };

    const hasProcesses = Array.isArray(process) && process.length > 0;

    const hasTablas = Array.isArray(tablasExtraccion) && tablasExtraccion.length > 0;

    const hasDimensions = Array.isArray(dimensions) && dimensions.length > 0;

    const hasDimensionFilters = Array.isArray(dimensionFilters) && dimensionFilters.length > 0;

    return (
        <div className="app-container">
            <Header />
            <div className="main-container flex">
                <Sidebar />
                <main className="main-content">
                    <div className='content_base'>
                        <Card className=" w-full   grid grid-cols-3 gap-x-5 text-sm">
                            <div >
                                <div>
                                    <h2 className="title mt-1">Selecciona el proceso a ejecutar</h2>
                                    <select
                                        className="select max-w-[172px] sm:max-w-[172px] lg:max-w-[250px] cursor-pointer"
                                        value={selectedProcess ? selectedProcess.id : ""}
                                        onChange={handleProcessChange}
                                        disabled={disabled || ProcessInProgress}
                                    >
                                        <option value="" disabled>Seleccionar</option>
                                        {hasProcesses ? (
                                            process.map((proceso) => (
                                                <option key={proceso.id} value={proceso.id}>
                                                    {proceso.description}
                                                </option>
                                            ))
                                        ) : (
                                            <option value="" disabled>Cargando procesos...</option>
                                        )}
                                    </select>
                                </div>

                                {selectedProcess && (
                                    <>
                                        <div className='mt-15'>
                                            <h2 className="title">Selecciona la tabla de extracción</h2>
                                            <select
                                                className="select sm:max-w-[172px] lg:max-w-[250px] cursor-pointer"
                                                value={selectedTable ? selectedTable.id : ""}
                                                onChange={handleTableChange}
                                                disabled={disabled || ProcessInProgress}
                                            >
                                                <option value="" disabled>Seleccionar</option>

                                                {hasTablas ? (
                                                    <>
                                                        <option value='todas'>Todas</option>
                                                        {
                                                            tablasExtraccion.map((tabla) => (
                                                                <option key={tabla.id} value={tabla.id}>
                                                                    {tabla.description}
                                                                </option>
                                                            ))
                                                        }
                                                    </>
                                                ) : (
                                                    <option value="">Cargando tablas...</option>
                                                )}
                                            </select>
                                        </div>
                                        <div className="mt-15">
                                            <h2 className="title">Selecciona el tipo de carga</h2>
                                            {!isLoading ? (
                                                <>{loadOptions.map((option) => (
                                                    <label key={option.id} className="block mb-5 font-bold cursor-pointer">
                                                        <input
                                                            type="radio"
                                                            name="loadType"
                                                            value={option.description}
                                                            checked={loadType.description === option.description}
                                                            onChange={() => handleLoadTypeChange(option.description)}
                                                            className="mr-2 cursor-pointer"
                                                            disabled={disabled || ProcessInProgress}
                                                        />
                                                        {option.description}
                                                    </label>
                                                ))}</>
                                            ) : (
                                                <div className='w-40'>
                                                    <LoadingSpinner />
                                                </div>
                                            )}
                                        </div>
                                    </>
                                )}
                            </div>
                            {selectedProcess && (
                                <div className="">
                                    <div className='mt-1'>
                                        <h2 className="title">Selecciona el tipo de extracción</h2>
                                        {!isLoading ? (
                                            <div>
                                                {extractionOptions.map((option) => (
                                                    <div key={option.id} className="flex items-center font-bold mb-5">
                                                        <input
                                                            id={`extraction-${option.id}`}
                                                            type="radio"
                                                            name="extractionType"
                                                            value={option.description}
                                                            checked={extractionType.description === option.description}
                                                            onChange={() => handleExtractionTypeChange(option.description)}
                                                            className="mr-2 cursor-pointer"
                                                            disabled={disabled || ProcessInProgress}
                                                        />
                                                        <label htmlFor={`extraction-${option.id}`} className="cursor-pointer">
                                                            {option.description}
                                                        </label>
                                                    </div>
                                                ))}
                                            </div>) :
                                            (<div className='w-50'>
                                                <LoadingSpinner />
                                            </div>)
                                        }
                                    </div>

                                    <AnimatePresence>
                                        {extractionType.description === "Año y periodo" && (
                                            <>
                                                <motion.div
                                                    initial={{ opacity: 0, y: -10 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    exit={{ opacity: 0, y: -10 }}
                                                    transition={{ duration: 0.2, ease: "easeInOut" }}
                                                >
                                                    <div className="flex max-w-20 lg:mt-16 sm:mt-22  sm:flex-col  lg:flex-row sm:gap-3 lg:gap-9">

                                                        <h2 className="text-base text-[14px] font-bold">Año</h2>
                                                        <select
                                                            className="select"
                                                            value={year}
                                                            onChange={(e) => setYear(e.target.value)}
                                                            disabled={disabled || ProcessInProgress}
                                                        >
                                                            <option value="" disabled>Seleccionar</option>
                                                            {years.length > 0 ? (
                                                                years.map((y) => (
                                                                    <option key={y.id} value={y.id}>{y.id}</option>
                                                                ))
                                                            ) : null}

                                                        </select>
                                                    </div>
                                                </motion.div>

                                                <motion.div
                                                    initial={{ opacity: 0, y: -10 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    exit={{ opacity: 0, y: -10 }}
                                                    transition={{ duration: 0.2, ease: "easeInOut" }}
                                                >
                                                    <div className='flex gap-3 mt-6 sm:flex-col lg:flex-row'>
                                                        <h2 className="text-base font-bold  text-sm">Periodo</h2>
                                                        <div className="grid grid-cols-2 gap-1 ">
                                                            {periods.map((month) => (
                                                                <div key={month.id} className="flex items-center mb-2 mr-1">
                                                                    <input
                                                                        id={`period-${month.id}`}
                                                                        type="checkbox"
                                                                        name="period"
                                                                        value={month.id}
                                                                        checked={selectedPeriods.includes(month.id)}
                                                                        onChange={() => handlePeriodChange(month)}
                                                                        className="mr-1 w-4 cursor-pointer"
                                                                        disabled={disabled || ProcessInProgress}
                                                                    />
                                                                    <label htmlFor={`period-${month.id}`} className="cursor-pointer text-sm">{month.name}</label>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                </motion.div>
                                            </>
                                        )}
                                    </AnimatePresence>
                                </div>
                            )}

                            {selectedProcess && !isLoading && (
                                <>
                                    {(selectedTable != "todas" && extractionType.description != 'Default') && (
                                        <div>
                                            <div>
                                                <h2 className="title">Filtros</h2>
                                                <button
                                                    className="flex mb-1 px-2 gap-2 py-1 text-black rounded text-sm border border-gray-500 transition-all duration-100 hover:bg-gray-200 cursor-pointer active:scale-99"
                                                    style={{ backgroundColor: "rgba(255, 255, 255, 0.512)" }}
                                                    onClick={() => setShowFilters(prev => !prev)}
                                                >
                                                    {showFilters ? <><img className='w-5' src={imgMenos} alt="" /> Menos filtros</> : <><img className='w-5' src={imgAdd} alt="" /> Más filtros</>}
                                                </button>
                                            </div>

                                            <AnimatePresence>
                                                {showFilters && selectedTable && (
                                                    <>
                                                        <motion.div
                                                            initial={{ opacity: 0, y: -5 }}
                                                            animate={{ opacity: 1, y: 0 }}
                                                            exit={{ opacity: 0, y: -5 }}
                                                            transition={{ duration: 0.2, ease: "easeInOut" }}
                                                        >
                                                            <h2 className="text-base font-bold mb-1 text-sm mt-12 mb-4">Dimensiones</h2>
                                                            <select
                                                                className="select sm:max-w-[172px] lg:max-w-[250px] cursor-pointer"
                                                                value={selectedDimension ? selectedDimension.id : ""}
                                                                onChange={handleDimensionChange}
                                                                disabled={disabled || ProcessInProgress}
                                                            >
                                                                <option value="">{selectedDimension ? "Deseleccionar" : "Seleccionar"}</option>
                                                                {hasDimensions ? (
                                                                    dimensions.map((dimension) => (
                                                                        <option key={dimension.id} value={dimension.id}>
                                                                            {dimension.description}
                                                                        </option>
                                                                    ))
                                                                ) : (
                                                                    <option value="">
                                                                        {!isLoading && !hasDimensions ? 'No hay dimensiones' : 'Cargando dimensiones...'}
                                                                    </option>
                                                                )}
                                                            </select>
                                                        </motion.div>

                                                        <motion.div
                                                            initial={{ opacity: 0, y: -10 }}
                                                            animate={{ opacity: 1, y: 0 }}
                                                            exit={{ opacity: 0, y: -10 }}
                                                            transition={{ duration: 0.2, ease: "easeInOut", delay: 0 }}
                                                        >
                                                            {selectedDimension && (
                                                                <>
                                                                    <h3 className="text-base font-bold text-sm mt-16 mb-4">Filtros por dimensión</h3>

                                                                    <div
                                                                        tabIndex={0}
                                                                        onBlur={(e) => {
                                                                            if (
                                                                                !e.currentTarget.contains(e.relatedTarget)
                                                                            ) {
                                                                                setIsFilterDropdownOpen(false);
                                                                            }
                                                                        }}
                                                                        className='sm:max-w-[172px] lg:max-w-[260px]'
                                                                    >
                                                                        <div
                                                                            id="filter-dropdown-container"
                                                                            className={` ${!selectedDimension ? 'disabled' : ''}`}
                                                                        >
                                                                            <div
                                                                                className="procedure_dimension-filter cursor-pointer "
                                                                                onClick={selectedDimension ? toggleFilterDropdown : undefined}
                                                                            >
                                                                                <label className='cursor-pointer whitespace-nowrap overflow-hidden text-ellipsis max-w-[calc(100%-20px)]'>{getSelectedFiltersText()}</label>
                                                                                <img src={imgFlecha} alt="▼" />
                                                                            </div>
                                                                        </div>
                                                                        {isFilterDropdownOpen && selectedDimension && (
                                                                            <div className="procedure__dimension-filter-all w-full">
                                                                                {hasDimensionFilters ? (
                                                                                    <>
                                                                                        <label>
                                                                                            <input
                                                                                                type="checkbox"
                                                                                                checked={selectedFilters.length === dimensionFilters.length && dimensionFilters.length > 0}
                                                                                                onChange={handleSelectAllFilters}
                                                                                                disabled={disabled || ProcessInProgress}
                                                                                                className="cursor-pointer"
                                                                                            />
                                                                                            Seleccionar todo
                                                                                        </label>
                                                                                        {dimensionFilters.map((filter) => (
                                                                                            <label key={filter.id} className="cursor-pointer">
                                                                                                <input
                                                                                                    type="checkbox"
                                                                                                    checked={selectedFilters.some(selected => selected.id === filter.id)}
                                                                                                    onChange={() => handleSelectFilter(filter)}
                                                                                                    disabled={disabled || ProcessInProgress}
                                                                                                />
                                                                                                {filter.description == "Transportes México" ?  `${filter.id}_${filter.description}` : filter.description}
                                                                                                
                                                                                            </label>
                                                                                        ))}
                                                                                    </>
                                                                                ) : (
                                                                                    <>
                                                                                    {!isLoading && !hasDimensionFilters ? (
                                                                                        <div>No hay filtros</div>
                                                                                    ) : (
                                                                                        <div>Cargando filtros...</div>
                                                                                    )}
                                                                                    </>
                                                                                )}

                                                                            </div>
                                                                        )}
                                                                    </div>
                                                                </>
                                                            )}
                                                        </motion.div>
                                                    </>
                                                )}
                                            </AnimatePresence>
                                        </div>
                                    )}

                                    <div className="col-span-3 flex justify-end items-center mr-10">
                                        {selectedTable && !ProcessInProgress && <div className="procedures-button font-bold w-30 h-10 text-center" onClick={handleExecute}>
                                            Ejecutar
                                        </div>}
                                    </div>
                                </>
                            )}

                            <ModalMessage
                                message="Presiona <strong>Continuar</strong> para confirmar que deseas ejecutar el proceso."
                                textBtn1="Continuar"
                                textBtn2="Cancelar"
                                btn1={handleConfirm}
                                btn2={() => setIsModalOpen(false)}
                                isOpen={isModalOpen}
                                onClose={() => setIsModalOpen(false)}
                            />
                            <ModalMessage
                                message={localMessage}
                                textBtn1="Aceptar"
                                btn1={handleModalCloseMessage}
                                isOpen={modalMessageOpen}
                                onClose={handleModalCloseMessage}
                            />
                        </Card>
                        <ModalProgress
                            title={'Proceso en ejecución...'}
                            isOpen={modalOpenProgress}
                        />
                    </div>
                </main>

            </div>
        </div>
    );
}

function Card({ children, className }) {
    return (
        <div className={` ${className}`}>
            {children}
        </div>
    );
}

export default ExecuteProcess;