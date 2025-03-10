import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from "framer-motion";
import Select from 'react-select';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import Header from "../components/header";
import Sidebar from "../components/sidebar";
import { getJobs, getTablasExtraccion, getDimensiones } from "../api/procedures";
import BaseModal from "../components/modalForm";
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
    const [year, setYear] = useState("2025");
    const [period, setPeriod] = useState("Febrero");
    const [filters, setFilters] = useState([]);
    const [showFilters, setShowFilters] = useState(false);
    const [selectedProcess, setSelectedProcess] = useState(null);
    const [selectedTable, setSelectedTable] = useState(null);
    const [selectedDimension, setSelectedDimension] = useState(null);
    const [isFilterDropdownOpen, setIsFilterDropdownOpen] = useState(false);

    const filterOptions = [
        "Ventas", "Costo de operación", "Costo de mantenimiento", "Gastos generales"
    ];

    const handleExecute = () => {
        setIsModalOpen(true);
    };

    const handleConfirm = () => {
        console.log("Ejecutando acción...");
        console.log("Proceso seleccionado:", selectedProcess);
        console.log("Tabla seleccionada:", selectedTable);
        console.log("Dimensión seleccionada:", selectedDimension);
        setIsModalOpen(false);
    };

    useEffect(() => {
        const fetchJobs = async () => {
            try {
                const procesos = await getJobs();
                console.log("Procesos obtenidos:", procesos);
                setProcess(procesos);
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
                setTablasExtraccion(tablas);
                setSelectedTable(null); 
                setSelectedDimension(null); 
                setDimensions([]); 
            } catch (error) {
                console.error("Error al obtener tablas de extracción", error);
                setTablasExtraccion([]);
            }
        };

        fetchTablasExtraccion();
    }, [selectedProcess]);

    useEffect(() => {
        const fetchDimensions = async () => {
            if (!selectedTable) return;
            try {
                // Verificar que selectedTable.id existe y es un valor válido
                if (!selectedTable.id) {
                    console.error("ID de tabla no válido:", selectedTable);
                    return;
                }

                console.log("Consultando dimensiones para tabla:", selectedTable);
                console.log("ID de tabla:", selectedTable.id);

                // Asegúrate de que el ID se pasa correctamente, convertido a número si es necesario
                const tableId = Number(selectedTable.id);
                const dimensiones = await getDimensiones(tableId);

                console.log("Dimensiones obtenidas:", dimensiones);

                // Verifica si dimensiones es undefined o null
                if (!dimensiones) {
                    console.error("La función getDimensiones devolvió undefined o null");
                    setDimensions([]);
                    return;
                }

                setDimensions(dimensiones);
                setSelectedDimension(null); // Resetear la dimensión seleccionada cuando cambia la tabla
            } catch (error) {
                console.error("Error al obtener dimensiones", error);
                console.error("Detalles del error:", error.message, error.stack);
                setDimensions([]);
            }
        };

        fetchDimensions();
    }, [selectedTable]);

    const periods = [
        "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
        "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
    ];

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
        // Verifica si hay un ID seleccionado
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

    const handleSelectAllFilters = () => {
        if (filters.length === filterOptions.length) {
            setFilters([]);
        } else {
            setFilters([...filterOptions]);
        }
    };

    const handleSelectFilter = (filter) => {
        setFilters(prev =>
            prev.includes(filter)
                ? prev.filter(f => f !== filter)
                : [...prev, filter]
        );
    };

    const getSelectedFiltersText = () => {
        if (filters.length === 0) return "Seleccionar";
        let text = filters.join(", ");
        return text.length > 15 ? `${text.slice(0, 12)}… (${filters.length})` : text;
    };

    // Cierra el dropdown cuando se hace clic fuera
    useEffect(() => {
        const handleClickOutside = (event) => {
            const dropdown = document.getElementById("filter-dropdown-container");
            if (dropdown && !dropdown.contains(event.target)) {
                setIsFilterDropdownOpen(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);

    return (
        <div className="app-container">
            <Header />
            <div className="main-container flex">
                <Sidebar />
                <Card className="p-4 w-full mx-3 my-3 bg-white/60 shadow-sm rounded-md grid grid-cols-3 gap-x-10 text-sm border border-gray-400">
                    <div className="ml-2 border-r border-gray-300">
                        <div className='h-1/3'>
                            <h2 className="title">Selecciona el proceso a ejecutar</h2>
                            <select
                                className="select"
                                value={selectedProcess ? selectedProcess.id : ""}
                                onChange={handleProcessChange}
                            >
                                <option value="" disabled>Seleccionar</option>
                                {process.length > 0 ? (
                                    process.map((proceso) => (
                                        <option key={proceso.id} value={proceso.id}>
                                            {proceso.description}
                                        </option>
                                    ))
                                ) : (
                                    <option value="">Cargando procesos...</option>
                                )}
                            </select>
                        </div>

                        {selectedProcess && (
                            <>
                                <div className='h-1/3'>
                                    <h2 className="title">Selecciona la tabla de extracción</h2>
                                    <select
                                        className="select"
                                        value={selectedTable ? selectedTable.id : ""}
                                        onChange={handleTableChange}
                                    >
                                        <option value="">Seleccionar</option>
                                        {tablasExtraccion.length > 0 ? (
                                            tablasExtraccion.map((tabla) => (
                                                <option key={tabla.id} value={tabla.id}>
                                                    {tabla.description}
                                                </option>
                                            ))
                                        ) : (
                                            <option value="">Cargando tablas...</option>
                                        )}
                                    </select>
                                </div>
                                <div className='h-1/3'>
                                    <h2 className="title">Selecciona el tipo de carga</h2>
                                    {['Actual', 'Presupuesto'].map(type => (
                                        <label key={type} className="block mb-1">
                                            <input type="radio" name="loadType" value={type} checked={loadType === type} onChange={() => setLoadType(type)} className="mr-1" />
                                            {type}
                                        </label>
                                    ))}
                                </div>
                            </>
                        )}
                    </div>

                    {selectedProcess && (
                        <div className="grid border-r border-gray-300">
                            {/* Tipo de extracción */}
                            <div>
                                <h2 className="title">Selecciona el tipo de extracción</h2>
                                {['Default', '13 meses', '24 meses', 'Año y periodo'].map(type => {
                                    const id = `extraction-${type.replace(/\s+/g, '-').toLowerCase()}`; // Genera un ID único

                                    return (
                                        <div key={type} className="flex items-center mb-1">
                                            <input
                                                id={id}
                                                type="radio"
                                                name="extractionType"
                                                value={type}
                                                checked={extractionType === type}
                                                onChange={() => setExtractionType(type)}
                                                className="mr-2"
                                            />
                                            <label htmlFor={id} className="cursor-pointer">{type}</label>
                                        </div>
                                    );
                                })}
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
                                            <div>
                                                <h2 className="text-base font-bold mb-1">Año</h2>
                                                <select
                                                    className="select" value={year}
                                                    onChange={(e) => setYear(e.target.value)}
                                                >
                                                    {Array.from({ length: 201 }, (_, i) => new Date().getFullYear() - 100 + i).map((y) => (
                                                        <option key={y} value={y}>{y}</option>
                                                    ))}
                                                </select>
                                            </div>
                                        </motion.div>

                                        <motion.div
                                            initial={{ opacity: 0, y: -10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: -10 }}
                                            transition={{ duration: 0.2, ease: "easeInOut" }}
                                        >
                                            <div>
                                                <h2 className="text-base font-bold mb-1">Periodo</h2>
                                                <div className="grid grid-cols-2 gap-1">
                                                    {periods.map(month => {
                                                        const id = `period-${month.replace(/\s+/g, '-').toLowerCase()}`; // Genera un ID único
                                                        return (
                                                            <div key={month} className="flex items-center">
                                                                <input
                                                                    id={id}
                                                                    type="radio"
                                                                    name="period"
                                                                    value={month}
                                                                    checked={period === month}
                                                                    onChange={() => setPeriod(month)}
                                                                    className="mr-1"
                                                                />
                                                                <label htmlFor={id} className="cursor-pointer">{month}</label>
                                                            </div>
                                                        );
                                                    })}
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
                            <div className="grid mr-2">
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
                                    {showFilters && (
                                        <>
                                            {/* Dimensiones */}
                                            <motion.div
                                                initial={{ opacity: 0, y: -10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                exit={{ opacity: 0, y: -10 }}
                                                transition={{ duration: 0.2, ease: "easeInOut" }}
                                            >
                                                <h2 className="text-base font-bold mb-1">Dimensiones</h2>
                                                <select
                                                    className="select"
                                                    value={selectedDimension ? selectedDimension.id : ""}
                                                    onChange={handleDimensionChange}
                                                >
                                                    <option value="">Seleccionar</option>
                                                    {dimensions.length > 0 ? (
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

                                            {/* Nuevo componente de Filtros por Dimensión con diseño personalizado */}
                                            <motion.div
                                                initial={{ opacity: 0, y: -10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                exit={{ opacity: 0, y: -10 }}
                                                transition={{ duration: 0.2, ease: "easeInOut", delay: 0 }}
                                            >
                                                <h3 className="text-base font-bold mb-1">Filtros por dimensión</h3>
                                                <div
                                                    className={`sync_tables-filter-option3 ${false ? 'disabled' : ''}`}
                                                    onClick={toggleFilterDropdown}
                                                >
                                                    <div className="sync_tables-filter-select2">
                                                        <label>{getSelectedFiltersText()}</label>
                                                        <img src={imgFlecha} alt="▼" />
                                                    </div>
                                                </div>
                                                {isFilterDropdownOpen && (
                                                    <div className="sync__tables-filter-all">
                                                        <label>
                                                            <input
                                                                type="checkbox"
                                                                checked={filters.length === filterOptions.length}
                                                                onChange={handleSelectAllFilters}
                                                            />
                                                            Seleccionar todo
                                                        </label>
                                                        {filterOptions.map((filter) => (
                                                            <label key={filter}>
                                                                <input
                                                                    type="checkbox"
                                                                    checked={filters.includes(filter)}
                                                                    onChange={() => handleSelectFilter(filter)}
                                                                />
                                                                {filter}
                                                            </label>
                                                        ))}
                                                    </div>
                                                )}

                                            </motion.div>
                                        </>
                                    )}
                                </AnimatePresence>
                            </div>

                            <div className="col-span-3 flex justify-end items-start mt-2">
                                <button className="procedures-button" onClick={handleExecute}>
                                    Ejecutar
                                </button>
                            </div>
                        </>
                    )}

                    <ModalMessage
                        message="¿Estás seguro de ejecutar?"
                        textBtn1="Sí, ejecutar"
                        textBtn2="Cancelar"
                        colorBtn2="red"
                        btn1={handleConfirm}
                        btn2={() => setIsModalOpen(false)}
                        isOpen={isModalOpen}
                        onClose={() => setIsModalOpen(false)}
                    />
                </Card>
            </div>
        </div>
    );
}

function Card({ children, className }) {
    return (
        <div className={`p-4 border rounded-lg shadow-md bg-white ${className}`}>
            {children}
        </div>
    );
}

export default ExecuteStoredProcedure;