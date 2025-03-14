import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from "framer-motion";
import Header from "../components/header";
import Sidebar from "../components/sidebar";
import { getJobs, getTablasExtraccion, getDimensiones, getFiltrosDimensiones, getAnios } from "../api/procedures";
import ModalMessage from "../components/modalMessage";
import "../css/executeStoredProcedure.css";
import '../css/generalModulos.css';
import '../css/modal.css';
import imgFlecha from '../assets/images/flecha-abajo.png';

const ExecuteStoredProcedure = () => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [process, setProcess] = useState([]);
    const [tablasExtraccion, setTablasExtraccion] = useState([]);
    const [dimensions, setDimensions] = useState([]);
    const [extractionType, setExtractionType] = useState("Default");
    const [loadType, setLoadType] = useState("Actual");
    const [year, setYear] = useState("seleccionar");
    const [years, setYears] = useState([]);
    const [selectedPeriods, setSelectedPeriods] = useState([])
    const [dimensionFilters, setDimensionFilters] = useState([]);
    const [showFilters, setShowFilters] = useState(false);
    const [selectedProcess, setSelectedProcess] = useState(null);
    const [selectedTable, setSelectedTable] = useState(null);
    const [selectedDimension, setSelectedDimension] = useState(null);
    const [isFilterDropdownOpen, setIsFilterDropdownOpen] = useState(false);
    // Modificamos esto para guardar objetos completos en lugar de solo IDs
    const [selectedFilters, setSelectedFilters] = useState([]);

    const handleExecute = () => {
        setIsModalOpen(true);
    };

    const handleConfirm = () => {
        console.log("Ejecutando acción...");
        console.log("Proceso seleccionado:", selectedProcess);

        // If "todas" is selected, log all tables
        if (selectedTable === "todas") {
            console.log("Todas las tablas seleccionadas:", tablasExtraccion);
        } else {
            console.log("Tabla seleccionada:", selectedTable);
        }

        console.log("Dimensión seleccionada:", selectedDimension);
        console.log("Filtros seleccionados (objetos completos):", selectedFilters);
        console.log("Periodos:", selectedPeriods);
        console.log("Tipo de extracción:", extractionType);
        console.log("Tipo de carga:", loadType);
        console.log("Año:", year);
        setIsModalOpen(false);
    };

    useEffect(() => {
        const fetchJobs = async () => {
            try {
                const procesos = await getJobs();
                console.log("Procesos obtenidos:", procesos);
                setProcess(procesos || []);
            } catch (error) {
                console.error("Error al obtener procesos", error);
                setProcess([]);
            }
        };

        fetchJobs();
    }, []);

    useEffect(() => {
        const fetchTablasExtraccion = async () => {
            if (!selectedProcess) return;
            try {
                const tablas = await getTablasExtraccion(selectedProcess.id);
                console.log("Tablas de extracción obtenidas:", tablas);
                setTablasExtraccion(tablas || []);
                const aniosResponse = await getAnios();
                console.log("años obtenidos", aniosResponse);

                // Verifica si aniosResponse tiene la propiedad 'anios' y es un array
                if (aniosResponse && aniosResponse.anios && Array.isArray(aniosResponse.anios)) {
                    setYears(aniosResponse.anios);
                } else {
                    // Si no tiene la estructura esperada, asigna directamente
                    setYears(aniosResponse || []);
                }
                setSelectedTable(null);
                setSelectedDimension(null);
                setDimensions([]);
                setDimensionFilters([]);
                setSelectedFilters([]);
            } catch (error) {
                console.error("Error al obtener tablas de extracción", error);
                setTablasExtraccion([]);
            }
        };
        fetchTablasExtraccion();
    }, [selectedProcess]);


    useEffect(() => {
        const fetchDimensions = async () => {
            if (!selectedTable) {
                setDimensions([])
                setDimensionFilters([])
                return;
            }
            try {

                if (selectedTable == "todas") {
                    return;
                }

                if (!selectedTable.id) {
                    console.error("ID de tabla no válido:", selectedTable);
                    return;
                }


                console.log("Consultando dimensiones para tabla:", selectedTable);
                console.log("ID de tabla:", selectedTable.id);

                
                const tableId = Number(selectedTable.id);
                const dimensiones = await getDimensiones(tableId);

                console.log("Dimensiones obtenidas:", dimensiones);

                
                if (!dimensiones) {
                    console.error("La función getDimensiones devolvió undefined o null");
                    setDimensions([]);
                    return;
                }

                setDimensions(dimensiones);
                setSelectedDimension(null); 
                setDimensionFilters([]); 
                setSelectedFilters([]); 
            } catch (error) {
                console.error("Error al obtener dimensiones", error);
                console.error("Detalles del error:", error.message, error.stack);
                setDimensions([]);
            }
        };

        fetchDimensions();
    }, [selectedTable]);

    
    useEffect(() => {
        const fetchDimensionFilters = async () => {
            if (!selectedDimension) {
                setSelectedDimension(null);
                return;
            }
            try {
                setDimensionFilters([])
                const nameDimension = selectedDimension.nameDimension;
                console.log("Consultando filtros para dimensión:", nameDimension);

                const filtros = await getFiltrosDimensiones(nameDimension);
                console.log("Filtros obtenidos:", filtros);

                if (!filtros) {
                    console.error("La función getFiltrosDimensiones devolvió undefined o null");
                    setDimensionFilters([]);
                    return;
                }

                setDimensionFilters(filtros);
                setSelectedFilters([]);
            } catch (error) {
                console.error("Error al obtener filtros de dimensión", error);
                console.error("Detalles del error:", error.message, error.stack);
                setDimensionFilters([]);
            }
        };

        fetchDimensionFilters();
    }, [selectedDimension]);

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
    // 3. Función para manejar la selección/deselección de periodos
    const handlePeriodChange = (periodId) => {
        setSelectedPeriods(prev =>
            prev.includes(periodId)
                ? prev.filter(id => id !== periodId)
                : [...prev, periodId]
        );
    };

    const handleProcessChange = (e) => {
        const selectedId = e.target.value;
        // Verifica si hay un ID seleccionado
        if (selectedId) {
            // Busca el proceso con ese ID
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
            setSelectedTable(selectedId);
            setSelectedDimension(null);
            setDimensions([]);
            setDimensionFilters([]);
            setSelectedFilters([]);
            return;
        }

        // Normal table selection logic
        if (selectedId) {
            // Busca la tabla con ese ID
            const selected = tablasExtraccion.find(tabla => tabla.id.toString() === selectedId.toString());
            console.log("Tabla seleccionada:", selected);

            if (selected) {
                setSelectedTable(selected);
                // Verificación adicional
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
        // Verifica si hay un ID seleccionado
        if (selectedId) {
            // Busca la dimensión con ese ID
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

    // Updated functions for filter selection - ahora guarda objetos completos
    const handleSelectAllFilters = () => {
        if (selectedFilters.length === dimensionFilters.length) {
            setSelectedFilters([]);
        } else {
            // Guarda todos los objetos de filtro completos
            setSelectedFilters([...dimensionFilters]);
        }
    };

    const handleSelectFilter = (filter) => {
        // Busca si el filtro ya está seleccionado por ID
        const isSelected = selectedFilters.some(selectedFilter => selectedFilter.id === filter.id);

        if (isSelected) {
            // Si ya está seleccionado, lo elimina
            setSelectedFilters(prev => prev.filter(item => item.id !== filter.id));
        } else {
            // Si no está seleccionado, agrega el objeto completo
            setSelectedFilters(prev => [...prev, filter]);
        }
    };

    const getSelectedFiltersText = () => {
        if (selectedFilters.length === 0) return "Seleccionar";

        if (selectedFilters.length === dimensionFilters.length) {
            return "Todos seleccionados";
        }

        // Get descriptions of selected filters
        const selectedDescriptions = selectedFilters.map(filter => filter.description);

        let text = selectedDescriptions.join(", ");
        return text.length > 15
            ? `${text.slice(0, 12)}… (${selectedFilters.length})`
            : text;
    };

    // Manejador para el tipo de extracción
    const handleExtractionTypeChange = (type) => {
        setExtractionType(type);
        console.log("Tipo de extracción seleccionado:", type);

        // Si cambia a un tipo que no es "Año y periodo", podríamos resetear los periodos
        if (type !== "Año y periodo") {
            setSelectedPeriods([]);
        }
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
                            <div className="ml-2">
                                <div className=''>
                                    <h2 className="title mt-1">Selecciona el proceso a ejecutar</h2>
                                    <select
                                        className="select"
                                        value={selectedProcess ? selectedProcess.id : ""}
                                        onChange={handleProcessChange}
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
                                                className="select"
                                                value={selectedTable ? selectedTable.id : ""}
                                                onChange={handleTableChange}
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
                                        <div className='mt-15'>
                                            <h2 className="title">Selecciona el tipo de carga</h2>
                                            {['Todos', 'Anterior', 'Actual', 'Presupuesto'].map(type => (
                                                <label key={type} className="block mb-5 font-bold">
                                                    <input type="radio" name="loadType" value={type} checked={loadType === type} onChange={() => setLoadType(type)} className="mr-1" />
                                                    {type}
                                                </label>
                                            ))}
                                        </div>
                                    </>
                                )}
                            </div>

                            {selectedProcess && (
                                <div className="grid">
                                    {/* Tipo de extracción */}
                                    <div className='mt-1'>
                                        <h2 className="title">Selecciona el tipo de extracción</h2>
                                        <div>
                                            {['Default', '13 meses', '24 meses', 'Año y periodo'].map(type => {
                                                const id = `extraction-${type.replace(/\s+/g, '-').toLowerCase()}`; // Genera un ID único

                                                return (
                                                    <div key={type} className="flex items-center  font-bold mb-5">
                                                        <input
                                                            id={id}
                                                            type="radio"
                                                            name="extractionType"
                                                            value={type}
                                                            checked={extractionType === type}
                                                            onChange={() => handleExtractionTypeChange(type)}
                                                            className="mr-2"
                                                        />
                                                        <label htmlFor={id} className="cursor-pointer">{type}</label>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>

                                    <AnimatePresence>
                                        {/* Periodo (Se muestra solo si "Año y periodo" está seleccionado) */}
                                        {extractionType === "Año y periodo" && (
                                            <>
                                                <motion.div
                                                    initial={{ opacity: 0, y: -10 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    exit={{ opacity: 0, y: -10 }}
                                                    transition={{ duration: 0.2, ease: "easeInOut" }}
                                                >
                                                    <div className="flex gap-9 mt-6">
                                                        <h2 className="text-base font-bold">Año</h2>
                                                        <select
                                                            className="select"
                                                            value={year}
                                                            onChange={(e) => setYear(e.target.value)}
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
                                                    <div className='flex gap-3 mt-6'>
                                                        <h2 className="text-base font-bold  text-sm">Periodo</h2>
                                                        <div className="grid grid-cols-2 gap-1 ">
                                                            {periods.map(month => (
                                                                <div key={month.id} className="flex items-center mb-2 mr-1">
                                                                    <input
                                                                        id={`period-${month.id}`}
                                                                        type="checkbox"
                                                                        name="period"
                                                                        value={month.id}
                                                                        checked={selectedPeriods.includes(month.id)}
                                                                        onChange={() => handlePeriodChange(month.id)}
                                                                        className="mr-1 w-4"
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

                            {selectedProcess && (
                                <>
                                    {(selectedTable != "todas" && extractionType != 'Default') && (
                                        <div>
                                            <div>
                                                <h2 className="title">Filtros</h2>
                                                <button
                                                    className="mb-1 px-3 py-1 text-black rounded text-sm border border-gray-500 transition-all duration-100 hover:bg-gray-200 cursor-pointer active:scale-99"
                                                    onClick={() => setShowFilters(prev => !prev)}
                                                >
                                                    {showFilters ? "➖ Menos filtros" : "➕ Más filtros"}
                                                </button>
                                            </div>

                                            <AnimatePresence>
                                                {showFilters && selectedTable && (
                                                    <>
                                                        {/* Dimensiones */}
                                                        <motion.div
                                                            initial={{ opacity: 0, y: -5 }}
                                                            animate={{ opacity: 1, y: 0 }}
                                                            exit={{ opacity: 0, y: -5 }}
                                                            transition={{ duration: 0.2, ease: "easeInOut" }}
                                                        >
                                                            <h2 className="text-base font-bold mb-1 text-sm mt-12 mb-4">Dimensiones</h2>
                                                            <select
                                                                className="select"
                                                                value={selectedDimension ? selectedDimension.id : ""}
                                                                onChange={handleDimensionChange}
                                                            >
                                                                <option value="" disabled>Seleccionar</option>
                                                                {hasDimensions ? (
                                                                    dimensions.map((dimension) => (
                                                                        <option key={dimension.id} value={dimension.id}>
                                                                            {dimension.description}
                                                                        </option>
                                                                    ))
                                                                ) : (
                                                                    <option value="">
                                                                        {selectedTable ? "Cargando dimensiones..." : "Seleccione una tabla primero"}
                                                                    </option>
                                                                )}
                                                            </select>
                                                        </motion.div>

                                                        {/* Componente de Filtros por Dimensión con diseño personalizado */}
                                                        <motion.div
                                                            initial={{ opacity: 0, y: -10 }}
                                                            animate={{ opacity: 1, y: 0 }}
                                                            exit={{ opacity: 0, y: -10 }}
                                                            transition={{ duration: 0.2, ease: "easeInOut", delay: 0 }}
                                                        >
                                                            {hasDimensionFilters && (
                                                                <>
                                                                    <h3 className="text-base font-bold text-sm mt-16 mb-4">Filtros por dimensión</h3>

                                                                    <div tabIndex={0} onBlur={(e) => {
                                                                        if (!e.currentTarget.contains(e.relatedTarget)) {
                                                                            setIsFilterDropdownOpen(false);
                                                                        }
                                                                    }}>
                                                                        <div className='w-full'>
                                                                            <div
                                                                                id="filter-dropdown-container" // Add ID for click outside detection
                                                                                className={`sync_tables-filter-option3 ${!selectedDimension ? 'disabled' : ''}`}
                                                                                onClick={selectedDimension ? toggleFilterDropdown : undefined}
                                                                            >
                                                                                <div className="procedure_tables-filter">
                                                                                    <label>{getSelectedFiltersText()}</label>
                                                                                    <img src={imgFlecha} alt="▼" />
                                                                                </div>
                                                                            </div>
                                                                            {isFilterDropdownOpen && selectedDimension && (
                                                                                <div className="procedure__tables-filter-all w-full">
                                                                                    <label>
                                                                                        <input
                                                                                            type="checkbox"
                                                                                            checked={selectedFilters.length === dimensionFilters.length && dimensionFilters.length > 0}
                                                                                            onChange={handleSelectAllFilters}
                                                                                        />
                                                                                        Seleccionar todo
                                                                                    </label>
                                                                                    {hasDimensionFilters ? (
                                                                                        dimensionFilters.map((filter) => (
                                                                                            <label key={filter.id}>
                                                                                                <input
                                                                                                    type="checkbox"
                                                                                                    checked={selectedFilters.some(selected => selected.id === filter.id)}
                                                                                                    onChange={() => handleSelectFilter(filter)}
                                                                                                />
                                                                                                {filter.description}
                                                                                            </label>
                                                                                        ))
                                                                                    ) : (
                                                                                        <div>No hay filtros disponibles</div>
                                                                                    )}
                                                                                </div>
                                                                            )}
                                                                        </div>
                                                                    </div>
                                                                </>
                                                            )}
                                                        </motion.div>
                                                    </>
                                                )}
                                            </AnimatePresence>
                                        </div>
                                    )}

                                    <div className="col-span-3 flex justify-end items-end mt-2 mr-3">
                                        <div className="procedures-button font-bold w-30 h-10 text-center mb-10 " onClick={handleExecute}>
                                            Ejecutar
                                        </div>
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
                        </Card>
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

export default ExecuteStoredProcedure;