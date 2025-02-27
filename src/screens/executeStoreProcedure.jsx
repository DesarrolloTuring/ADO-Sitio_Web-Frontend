import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from "framer-motion";
import Select from 'react-select';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import Header from "../components/header";
import Sidebar from "../components/sidebar";
import imgProcedures from "../assets/images/storedProcedure.png";
import { obtenerProductosPorCategoria, obtenerTodosLosProductos, agregarCliente } from "../api/procedures";
import BaseModal from "../components/modalForm";
import ModalMessage from "../components/modalMessage";
import "../css/executeStoredProcedure.css";
import '../css/generalModulos.css';
import '../css/modal.css';

const ExecuteStoredProcedure = () => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [process, setProcess] = useState("Proceso 1");
    const [dimensions, setDimensions] = useState("Lineas financieras");
    const [extractionType, setExtractionType] = useState("Año y periodo");
    const [loadType, setLoadType] = useState("Actual");
    const [year, setYear] = useState("2025");
    const [period, setPeriod] = useState("Febrero");
    const [filters, setFilters] = useState(["Ventas", "Costo de operación"]);
    const [showFilters, setShowFilters] = useState(false);

    const handleExecute = () => {
        setIsModalOpen(true);
    };

    const handleConfirm = () => {
        console.log("Ejecutando acción...");
        setIsModalOpen(false);
    };

    const periods = [
        "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
        "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
    ];

    const filterOptions = [
        "Ventas", "Costo de operación", "Costo de mantenimiento", "Gastos generales"
    ];

    // const toggleFilter = (filter) => {
    //     setFilters(prev =>
    //         prev.includes(filter) ? prev.filter(f => f !== filter) : [...prev, filter]
    //     );
    // };

    const [selectedOptions, setSelectedOptions] = useState([]);

    const options = [
        { value: 'apple', label: 'Apple' },
        { value: 'banana', label: 'Banana' },
        { value: 'orange', label: 'Orange' },
        { value: 'grape', label: 'Grape' },
    ];

    const handleChange = (selected) => {
        setSelectedOptions(selected);
    };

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
                                className="select" value={process}
                                onChange={(e) => setProcess(e.target.value)}
                            >
                                <option>Proceso 1</option>
                                <option>Proceso 2</option>
                            </select>
                        </div>

                        <div className='h-1/3'>
                            <h2 className="title">Selecciona la tabla de extracción</h2>
                            <select
                                className="select" value={process}
                                onChange={(e) => setProcess(e.target.value)}
                            >
                                <option>Todas</option>
                                <option>Tabla 1</option>
                                <option>Tabla 2</option>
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
                        <div></div>
                    </div>

                    <div className="grid border-r border-gray-300">
                        {/* Tipo de extracción */}
                        <div>
                            <h2 className="title">Selecciona el tipo de extracción</h2>
                            {['13 meses', '24 meses', 'Año y periodo'].map(type => {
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
                                            className="select" value={dimensions}
                                            onChange={(e) => setDimensions(e.target.value)}
                                        >
                                            <option disabled>Seleccione una opción</option>
                                            <option>Lineas financieras</option>
                                            <option>Negocio</option>
                                            <option>Indicador</option>
                                        </select>
                                    </motion.div>

                                    {/* Filtros por Dimensión */}
                                    <motion.div
                                        initial={{ opacity: 0, y: -10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -10 }}
                                        transition={{ duration: 0.2, ease: "easeInOut", delay: 0 }}
                                    >
                                        <h3 className="text-base font-bold mb-1">Filtros por dimensión</h3>
                                        <div>
                                            <Select
                                                isMulti
                                                options={options}
                                                value={selectedOptions}
                                                onChange={handleChange}
                                                placeholder="Select fruits..."
                                                className='select'
                                            />
                                            <div>
                                                <ul>
                                                    {selectedOptions.map((option) => (
                                                        <li key={option.value}>{option.label}</li>
                                                    ))}
                                                </ul>
                                            </div>
                                        </div>
                                        {/* <div className="border border-gray-500 p-2 rounded bg-gray-100 text-sm">
                                            <div className="flex items-center mb-2">
                                                <input
                                                    id="select-all"
                                                    type="checkbox"
                                                    checked={filters.length === filterOptions.length}
                                                    onChange={() => {
                                                        if (filters.length === filterOptions.length) {
                                                            setFilters([]); // Deselecciona todos
                                                        } else {
                                                            setFilters([...filterOptions]); // Selecciona todos
                                                        }
                                                    }}
                                                    className="mr-1"
                                                />
                                                <label htmlFor="select-all" className="cursor-pointer">Seleccionar todos</label>
                                            </div>

                                            {filterOptions.map(filter => {
                                                const id = `filter-${filter.replace(/\s+/g, '-').toLowerCase()}`; // Genera un ID único
                                                return (
                                                    <div key={filter} className="flex items-center mb-1">
                                                        <input
                                                            id={id}
                                                            type="checkbox"
                                                            checked={filters.includes(filter)}
                                                            onChange={() =>
                                                                setFilters(prev =>
                                                                    prev.includes(filter)
                                                                        ? prev.filter(f => f !== filter)
                                                                        : [...prev, filter]
                                                                )
                                                            }
                                                            className="mr-1"
                                                        />
                                                        <label htmlFor={id} className="cursor-pointer">{filter}</label>
                                                    </div>
                                                );
                                            })}
                                        </div> */}
                                        {/* <FilterSelect filterOptions={filterOptions} /> */}
                                    </motion.div>
                                </>
                            )}
                        </AnimatePresence>
                    </div>

                    <div className="col-span-3 flex justify-center items-start mt-2">
                        <button className="procedures-button" onClick={handleExecute}>
                            Ejecutar
                        </button>
                    </div>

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

function FilterSelect({ filterOptions }) {
    const [filters, setFilters] = useState(["Ventas", "Costo de operación"]);

    const handleChange = (event) => {
        const selectedValues = Array.from(event.target.selectedOptions, option => option.value);
        setFilters(selectedValues.includes("all") ? [...filterOptions] : selectedValues.filter(value => value !== "all"));
    };

    return (
        <div>
            <select
                multiple
                value={filters}
                onChange={handleChange}
                className="border border-gray-500 p-2 rounded bg-gray-100 text-sm w-full"
            >
                <option value="all">Seleccionar todos</option>
                {filterOptions.map(filter => (
                    <option key={filter} value={filter}>
                        {filter}
                    </option>
                ))}
            </select>
        </div>
    );
}

export default ExecuteStoredProcedure;