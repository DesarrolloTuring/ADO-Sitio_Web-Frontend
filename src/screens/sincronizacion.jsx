import React, { useState, useEffect } from 'react';
import '../css/generalModulos.css';
import '../css/sincronizacion.css';
import Header from "../components/header";
import Sidebar from "../components/sidebar";
import imgCheck from "../assets/images/check.png";
import { obtenerFiltros, obtenerTipoTablas, obtenerTablas } from '../api/sincronizacion';
import ModalMessage from '../components/modalMessage';
import imgFlecha from '../assets/images/flecha-abajo.png';
import ModalProgress from '../components/modalProgress';
import { useSync } from '../hooks/contextSync';
import LoadingSpinner from '../components/loading';
import { useAuth } from '../context/AuthContext';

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

    return (
        <div className="app-container">
            <Header />
            <div className="main-container">
                <Sidebar />
                <main className="main-content">
                    <div className="content_base">
                        <div className="sync__config">
                            <h2 className="sync__title">Tablas a sincronizar</h2>

                            <div className="sync__selector">
                                <select
                                    className="sync__dropdown"
                                    value={selectedTableType ? selectedTableType.id : ""}
                                    onChange={handleTableTypeChange}
                                    disabled={disabled || syncInProgress}
                                >
                                    <option value="" disabled>Seleccionar</option>
                                    {typeTables.map((tableType) => (
                                        <option key={tableType.id} value={tableType.id}>
                                            {tableType.descripcion}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {selectedTableType && (
                                <>
                                    <div className="sync__options">
                                        <h3 className="sync__title">Tipo de selección</h3>
                                        <label className="sync__radio">
                                            <input
                                                type="radio"
                                                name="selectionType"
                                                value="default"
                                                checked={selectionType === "default"}
                                                onChange={handleSelectionChange}
                                                disabled={disabled || syncInProgress}
                                            />
                                            Default
                                        </label>
                                        <label className="sync__radio">
                                            <input
                                                type="radio"
                                                name="selectionType"
                                                value="custom"
                                                checked={selectionType === "custom"}
                                                onChange={handleSelectionChange}
                                                disabled={disabled || syncInProgress}
                                            />
                                            Personalizada
                                        </label>
                                    </div>

                                    <div className="sync__options">
                                        <h3 className="sync__title sync__title2">Tipo de sincronización</h3>
                                        <label className="sync__radio">
                                            <input
                                                type="radio"
                                                name="syncType"
                                                value="diferencial"
                                                checked={syncType === "diferencial"}
                                                onChange={handleSyncTypeChange}
                                                disabled={disabled || syncInProgress}
                                            />
                                            Diferencial
                                        </label>
                                    </div>

                                    {(!disabled && !syncInProgress) && (
                                        <button
                                            className="sync__button"
                                            onClick={handleSyncClick}
                                            disabled={disabled || syncInProgress}
                                        >
                                            Sincronizar
                                        </button>
                                    )}


                                </>
                            )}
                        </div>

                        {selectedTableType && (
                            <div className="sync__table-list">
                                <h3 className="sync__table-title">Listado de tablas a sincronizar</h3>
                                <div className="sync__tables">
                                    <p>{selectedTableType !== "" ? `Tablas de ${selectedTableType.descripcion}` :
                                        "Seleccione un tipo de tabla"}</p>

                                    {selectedTableType.id === 310 && selectionType === "custom" && !loading && (
                                        <div className="sync__tables-filter">
                                            <div className='sync_tables-filter-container'>
                                                <h3 className='sync_tables-filter-title'>Filtros (obligatorios)</h3>
                                                <div className="sync__tables-filter-list">
                                                    <div className='sync_tables-filter-option'>
                                                        <label>Año</label>
                                                        <select
                                                            className='sync_tables-filter-select'
                                                            value={selectedYear}
                                                            onChange={(e) => setSelectedYear(e.target.value)}
                                                            disabled={disabled || syncInProgress}
                                                        >
                                                            <option value="" disabled>Seleccionar</option>
                                                            {years.map((year) => (
                                                                <option key={year.id} value={year.id}>
                                                                    {year.id}
                                                                </option>
                                                            ))}
                                                        </select>
                                                    </div>
                                                    <div className='sync_tables-filter-option2'>
                                                        <label className="sync_tables-filter-option2-name">Periodo</label>
                                                        <div tabIndex={0} onBlur={(e) => {
                                                            if (!e.currentTarget.contains(e.relatedTarget)) {
                                                                setIsPeriodDropdownOpen(false);
                                                            }
                                                        }}>
                                                            <div
                                                                className={`sync_tables-filter-option2 ${(disabled || syncInProgress) ? 'disabled' : ''}`}
                                                                onClick={!disabled && !syncInProgress ? togglePeriodDropdown : undefined}
                                                            >
                                                                <div className="sync_tables-filter-select2">
                                                                    <label>{getSelectedPeriodsText()}</label>
                                                                    <img src={imgFlecha} alt="" />
                                                                </div>
                                                            </div>
                                                            {isPeriodDropdownOpen && !disabled && !syncInProgress && (
                                                                <div className="sync__tables-filter-all">
                                                                    <label>
                                                                        <input
                                                                            type="checkbox"
                                                                            checked={selectedPeriods.length === periods.length}
                                                                            onChange={handleSelectAllPeriods}
                                                                        />
                                                                        Seleccionar todo
                                                                    </label>
                                                                    {periods.map((period) => (
                                                                        <label key={period.id}>
                                                                            <input
                                                                                type="checkbox"
                                                                                checked={selectedPeriods.some(selected => selected.id === period.id)}
                                                                                onChange={() => handleSelectPeriod(period)}
                                                                            />
                                                                            {period.name}
                                                                        </label>
                                                                    ))}
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className='sync_tables-filter-container'>
                                                <h3 className='sync_tables-filter-title'>Filtros (opcionales)</h3>
                                                <div className="sync__tables-filter-list">
                                                    {/* Líneas Financieras */}
                                                    <div className='sync_tables-filter-option2'>
                                                        <label className="sync_tables-filter-option2-name">Líneas Financieras</label>
                                                        <div tabIndex={0} onBlur={(e) => {
                                                            if (!e.currentTarget.contains(e.relatedTarget)) {
                                                                setIsLineasFinancierasDropdownOpen(false);
                                                            }
                                                        }}>
                                                            <div
                                                                className={`sync_tables-filter-option2 ${(disabled || syncInProgress) ? 'disabled' : ''}`}
                                                                onClick={!disabled && !syncInProgress ? toggleLineasFinancierasDropdown : undefined}
                                                            >
                                                                <div className="sync_tables-filter-select2">
                                                                    <label>{getSelectedLineasFinancierasText()}</label>
                                                                    <img src={imgFlecha} alt="" />
                                                                </div>
                                                            </div>
                                                            {isLineasFinancierasDropdownOpen && !disabled && !syncInProgress && (
                                                                <div className="sync__tables-filter-all">
                                                                    <label>
                                                                        <input
                                                                            type="checkbox"
                                                                            checked={selectedLineasFinancieras.length === lineasFinancieras.length}
                                                                            onChange={handleSelectAllLineasFinancieras}
                                                                        />
                                                                        Seleccionar todo
                                                                    </label>
                                                                    {lineasFinancieras.map((linea) => (
                                                                        <label key={linea.id}>
                                                                            <input
                                                                                type="checkbox"
                                                                                checked={selectedLineasFinancieras.some(selected => selected.id === linea.id)}
                                                                                onChange={() => handleSelectLineaFinanciera(linea)}
                                                                            />
                                                                            {linea.descripcion}
                                                                        </label>
                                                                    ))}
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                    <div className='sync_tables-filter-option2'>
                                                        <label className="sync_tables-filter-option2-name">Negocio</label>
                                                        <div tabIndex={0} onBlur={(e) => {
                                                            if (!e.currentTarget.contains(e.relatedTarget)) {
                                                                setIsBusinessDropdownOpen(false);
                                                            }
                                                        }}>
                                                            <div
                                                                className={`sync_tables-filter-option2 ${(disabled || syncInProgress) ? 'disabled' : ''}`}
                                                                onClick={!disabled && !syncInProgress ? toggleBusinessDropdown : undefined}
                                                            >
                                                                <div className="sync_tables-filter-select2">
                                                                    <label>{getSelectedBusinessesText()}</label>
                                                                    <img src={imgFlecha} alt="" />
                                                                </div>
                                                            </div>
                                                            {isBusinessDropdownOpen && !disabled && !syncInProgress && (
                                                                <div className="sync__tables-filter-all">
                                                                    <label>
                                                                        <input
                                                                            type="checkbox"
                                                                            checked={selectedBusinesses.length === negocios.length}
                                                                            onChange={handleSelectAllBusinesses}
                                                                        />
                                                                        Seleccionar todo
                                                                    </label>
                                                                    {negocios.map((negocio) => (
                                                                        <label key={negocio.id}>
                                                                            <input
                                                                                type="checkbox"
                                                                                checked={selectedBusinesses.some(selected => selected.id === negocio.id)}
                                                                                onChange={() => handleSelectBusiness(negocio)}
                                                                            />
                                                                            {negocio.descripcion.trim() === 'Transportes México'
                                                                                ? `${negocio.id}_${negocio.descripcion.trim()}` // <-- Formato cambiado aquí
                                                                                : negocio.descripcion.trim()}
                                                                        </label>
                                                                    ))}
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>

                                                    {/* Indicadores */}
                                                    <div className='sync_tables-filter-option2'>
                                                        <label className="sync_tables-filter-option2-name">Indicadores</label>
                                                        <div tabIndex={0} onBlur={(e) => {
                                                            if (!e.currentTarget.contains(e.relatedTarget)) {
                                                                setIsIndicadoresDropdownOpen(false);
                                                            }
                                                        }}>
                                                            <div
                                                                className={`sync_tables-filter-option2 ${(disabled || syncInProgress) ? 'disabled' : ''}`}
                                                                onClick={!disabled && !syncInProgress ? toggleIndicadoresDropdown : undefined}
                                                            >
                                                                <div className="sync_tables-filter-select2">
                                                                    <label>{getSelectedIndicadoresText()}</label>
                                                                    <img src={imgFlecha} alt="" />
                                                                </div>
                                                            </div>
                                                            {isIndicadoresDropdownOpen && !disabled && !syncInProgress && (
                                                                <div className="sync__tables-filter-all">
                                                                    <label>
                                                                        <input
                                                                            type="checkbox"
                                                                            checked={selectedIndicadores.length === indicadores.length}
                                                                            onChange={handleSelectAllIndicadores}
                                                                        />
                                                                        Seleccionar todo
                                                                    </label>
                                                                    {indicadores.map((indicador) => (
                                                                        <label key={indicador.id}>
                                                                            <input
                                                                                type="checkbox"
                                                                                checked={selectedIndicadores.some(selected => selected.id === indicador.id)}
                                                                                onChange={() => handleSelectIndicador(indicador)}
                                                                            />
                                                                            {indicador.descripcion}
                                                                        </label>
                                                                    ))}
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                    {loading ? (
                                        <LoadingSpinner size={30} />
                                    ) : (
                                        <div className="sync__tables-grid">
                                            <div className='sync__tables-grid-center'>
                                                <div className="sync__tables-column">
                                                    {column1.map((table) => (
                                                        <label key={table.id} className="sync__table-item">
                                                            {selectionType === "custom" ? (
                                                                <input
                                                                    type="checkbox"
                                                                    checked={selectedTables.some(selectedTable => selectedTable.id === table.id)}
                                                                    onChange={() => handleTableSelection(table)}
                                                                    disabled={disabled || syncInProgress}
                                                                />
                                                            ) : (
                                                                <img src={imgCheck} className='imgcheck' alt="" />
                                                            )}
                                                            <span>{table.descripcion || table.name}</span>
                                                        </label>
                                                    ))}
                                                </div>
                                            </div>
                                            <div className='sync__tables-grid-center'>
                                                <div className="sync__tables-column">
                                                    {column2.map((table) => (
                                                        <label key={table.id} className="sync__table-item">
                                                            {selectionType === "custom" ? (
                                                                <input
                                                                    type="checkbox"
                                                                    checked={selectedTables.some(selectedTable => selectedTable.id === table.id)}
                                                                    onChange={() => handleTableSelection(table)}
                                                                    disabled={disabled || syncInProgress}
                                                                />
                                                            ) : (
                                                                <img src={imgCheck} className='imgcheck' alt="" />
                                                            )}
                                                            <span>{table.descripcion || table.name}</span>
                                                        </label>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                        <ModalProgress
                            title={'Sincronización en curso...'}
                            isOpen={modalOpenProgress}
                        />
                    </div>
                    <ModalMessage
                        isOpen={modalOpen}
                        onClose={handleModalClose}
                        message="Presiona <strong>Continuar</strong> para confirmar que deseas realizar la sincronización."
                        textBtn1="Continuar"
                        textBtn2="Cancelar"
                        btn1={handleConfirmSync}
                        btn2={handleModalClose}
                    />
                    <ModalMessage
                        isOpen={modalOpenMessage}
                        onClose={handleModalCloseMessage}
                        message={localMessage}
                        textBtn1="Aceptar"
                        btn1={handleModalCloseMessage}
                    />
                </main>
            </div>
        </div>
    );
};

export default Sincronizacion;