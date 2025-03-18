import React, { useState, useEffect } from 'react';
import '../css/generalModulos.css';
import '../css/sincronizacion.css';
import Header from "../components/header";
import Sidebar from "../components/sidebar";
import imgCheck from "../assets/images/check.png";
import { obtenerFiltros } from '../api/sincronizacion';
import ModalMessage from '../components/modalMessage';
import imgFlecha from '../assets/images/flecha-abajo.png';
import ModalProgress from '../components/modalProgress';
import { useSync } from '../hooks/contextSync';
import LoadingSpinner from '../components/loading';

const Sincronizacion = () => {
    // Estados del componente
    const [selectionType, setSelectionType] = useState("default");
    const [syncType, setSyncType] = useState("diferencial");
    const [selectedTableType, setSelectedTableType] = useState("");
    const [selectedYear, setSelectedYear] = useState("");
    const [selectedPeriods, setSelectedPeriods] = useState([]);
    const [selectedBusinesses, setSelectedBusinesses] = useState([]);
    const [selectedUnits, setSelectedUnits] = useState([]);
    const [isBusinessDropdownOpen, setIsBusinessDropdownOpen] = useState(false);
    const [isPeriodDropdownOpen, setIsPeriodDropdownOpen] = useState(false);
    const [isUnitDropdownOpen, setIsUnitDropdownOpen] = useState(false);
    const [selectedTables, setSelectedTables] = useState([]);
    const [negocios, setNegocios] = useState([]);
    const [modalOpen, setModalOpen] = useState(false);
    const [isOpenModalCancel, setIsOpenModalCancel] = useState(false);
    const [years, setYears] = useState([]);
    const [unidades, setUnidades] = useState([]);
    const [modalOpenMessage, setModalOpenMessage] = useState(false);
    const [localMessage, setLocalMessage] = useState('');
    const [loading, setLoading] = useState(false);

    // Obtener estados y funciones del contexto de sincronización actualizado
    const {
        syncInProgress,
        progress,
        message,
        setMessage,
        modalOpenProgress,
        disabled,
        startSync,
    } = useSync();

    // Efecto para cargar los filtros cuando se selecciona el tipo de tabla y el tipo de selección
    useEffect(() => {
        if (selectedTableType === "fact" && selectionType === "custom") {
            const cargarFiltros = async () => {
                try {
                    setLoading(true);
                    const data = await obtenerFiltros();

                    if (data.error) {
                        throw new Error(data.error); 
                    }

                    console.log('Filtros:', data);
                    setNegocios(data.negocios || []); 
                    setUnidades(data.unidades || []);
                    setYears(data.anios || []);
                } catch (error) {
                    console.error('Error al cargar los filtros:', error);
                    setLocalMessage(error.message);
                    setModalOpenMessage(true);
                } finally {
                    setLoading(false);
                }
            };

            cargarFiltros();
        }

    }, [selectedTableType, selectionType]);

    // Efecto para gestionar el modal de mensaje cuando cambia el mensaje del contexto
    useEffect(() => {
        if (message) {
            setLocalMessage(message);
            setModalOpenMessage(true);
        }
    }, [message]);

    // Guardar estado de la interfaz en localStorage
    useEffect(() => {
        if (selectedTableType) {
            const uiState = {
                selectionType,
                syncType,
                selectedTableType,
                selectedYear,
                selectedPeriods,
                selectedBusinesses,
                selectedUnits,
                selectedTables,
            };
            localStorage.setItem('syncUIState', JSON.stringify(uiState));
        }
    }, [
        selectionType,
        syncType,
        selectedTableType,
        selectedYear,
        selectedPeriods,
        selectedBusinesses,
        selectedUnits,
        selectedTables
    ]);

    // Recuperar estado de la interfaz al cargar el componente
    useEffect(() => {
        const savedUIState = localStorage.getItem('syncUIState');

        if (savedUIState) {
            const uiState = JSON.parse(savedUIState);
            setSelectionType(uiState.selectionType);
            setSyncType(uiState.syncType);
            setSelectedTableType(uiState.selectedTableType);
            setSelectedYear(uiState.selectedYear);
            setSelectedPeriods(uiState.selectedPeriods);
            setSelectedBusinesses(uiState.selectedBusinesses);
            setSelectedUnits(uiState.selectedUnits);
            setSelectedTables(uiState.selectedTables);
        }

    }, []);

    useEffect(() => {
        if (!syncInProgress && modalOpenProgress) {
            localStorage.removeItem('syncUIState');
        }
    }, [syncInProgress, modalOpenProgress]);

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
        let text = selectedPeriods.map(period => period.name).join(", ");
        return text.length > 15 ? `${text.slice(0, 12)}… (${selectedPeriods.length})` : text;
    };

    // Handlers for units
    const toggleUnitDropdown = () => {
        setIsUnitDropdownOpen(!isUnitDropdownOpen);
    };

    const handleSelectAllUnits = () => {
        if (selectedUnits.length === unidades.length) {
            setSelectedUnits([]);
        } else {
            setSelectedUnits(unidades);
        }
    };

    const handleSelectUnit = (unit) => {
        setSelectedUnits(prevSelected =>
            prevSelected.some(selected => selected.id === unit.id)
                ? prevSelected.filter(u => u.id !== unit.id)
                : [...prevSelected, unit]
        );
    };

    const getSelectedUnitsText = () => {
        if (selectedUnits.length === 0) return "Seleccionar";
        let text = selectedUnits.map(unit => unit.descripcion).join(", ");
        return text.length > 15 ? `${text.slice(0, 12)}… (${selectedUnits.length})` : text;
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
        let text = selectedBusinesses.map(business => business.descripcion).join(", ");
        return text.length > 15 ? `${text.slice(0, 12)}… (${selectedBusinesses.length})` : text;
    };

    const handleSelectionChange = (e) => {
        setSelectionType(e.target.value);
    };

    const handleTableTypeChange = (e) => {
        setSelectedTableType(e.target.value);
        setSelectedTables([]);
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
        switch (selectedTableType) {
            case "dimension":
                return splitIntoColumns(dimensionTables);
            case "fact":
                return splitIntoColumns(factTables);
            case "work":
                return splitIntoColumns(workTables);
            default:
                return { column1: [], column2: [] };
        }
    };

    const handleSyncClick = () => {
        setModalOpen(true);
    };

    const handleModalClose = () => {
        setModalOpen(false);
    };

    const handleModalCloseCancel = () => {
        setIsOpenModalCancel(false);
    };

    const handleModalOpenCancel = () => {
        setIsOpenModalCancel(true);
    };

    const handleCancel = () => {
        setIsOpenModalCancel(false);
    };

    const handleModalCloseMessage = () => {
        setModalOpenMessage(false);
        setLocalMessage('');
        setMessage('');
    };

    // Actualizado para usar el contexto nuevo
    const handleConfirmSync = async () => {

        if (selectedTableType === "fact" && selectionType === "custom" && (!selectedYear || selectedPeriods.length === 0)) {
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
        const syncParams = {
            clientId: 'gera35san@gmail.com',
            tableType: selectedTableType,
            selectionType,
            syncType,
            selectedTables: selectionType === 'custom' ? JSON.stringify(selectedTables) : [],
            filters: selectedTableType === 'fact' && selectionType === 'custom' ? JSON.stringify({
                year: selectedYear,
                periods: selectedPeriods.map(p => ({ id: p.id, name: p.name })),
                businesses: selectedBusinesses.map(b => ({ id: b.id, descripcion: b.descripcion })),
                units: selectedUnits.map(u => ({ id: u.id, descripcion: u.descripcion }))
            }) : null
        };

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

    const dimensionTables = [
        { id: 1, name: "DI_Anio" },
        { id: 2, name: "DI_Indicadores" },
        { id: 3, name: "DI_LineasFinancieras" },
        { id: 4, name: "DI_LineasFinancierasDetalle" },
        { id: 5, name: "DI_LineasFinancierasDetalle_b" },
        { id: 6, name: "DI_Medida" },
        { id: 7, name: "DI_Negocio" },
        { id: 8, name: "DI_NegocioDetalle" },
        { id: 9, name: "DI_NegocioDetalleCascada" },
        { id: 10, name: "DI_NegocioPrincipal" },
        { id: 11, name: "DI_Periodo" },
        { id: 12, name: "DI_Unidad" }
    ];

    const factTables = [
        { id: 1, name: "FT_Comentarios" },
        { id: 2, name: "FT_Indicadores" },
        { id: 3, name: "FT_LineasFinancieras" },
        { id: 4, name: "FT_LineasFinancierasCascada" },
        { id: 5, name: "FT_LineasFinancierasDetalle" },
        { id: 6, name: "FT_NegocioDetalleCascada" },
        { id: 7, name: "FT_ResultadosCascada" }
    ];

    const workTables = [
        { id: 1, name: "TT_EscenarioBRAIN" },
        { id: 2, name: "TT_IndicadorCodigo" },
        { id: 3, name: "TT_IndicadoresBRAIN" },
        { id: 4, name: "TT_IndicadoresFormatoNumerico" },
        { id: 5, name: "TT_IndicadorLineaFinanciera" },
        { id: 6, name: "TT_IndicadorTendencia" },
        { id: 7, name: "TT_IndicadorTendenciaLineaFinanciera" },
        { id: 8, name: "TT_LineaFinancieraCascadaBRAIN" },
        { id: 9, name: "TT_LineaFinancieraDetallePaso" },
        { id: 10, name: "TT_LineaFinancieraUnidad" },
        { id: 11, name: "TT_LineasFinancierasBRAIN" },
        { id: 12, name: "TT_LineasFinancierasCascada" },
        { id: 13, name: "TT_MetricasExtraccionEspecial" },
        { id: 14, name: "TT_NegocioCodigo" },
        { id: 15, name: "TT_NegocioDetalleCascadaBRAIN" },
        { id: 16, name: "TT_NegocioDetalleCodigo" },
        { id: 17, name: "TT_NegocioDetalleLFCascada" },
        { id: 18, name: "TT_ReporteComentarios" },
        { id: 19, name: "TT_RubroComentarios" },
        { id: 20, name: "TT_TipoCambio" },
        { id: 21, name: "TT_UNEsComentarios" },
        { id: 22, name: "TT_Variables" }
    ];

    const { column1, column2 } = getSelectedTables();

    const resetAll = () => {
        setSelectedTableType("");
        setSelectedYear("");
        setSelectedPeriods([]);
        setSelectedBusinesses([]);
        setSelectedUnits([]);
        setSelectedTables([]);
        setSelectionType("default");
        setSyncType("diferencial");
        localStorage.removeItem('syncUIState');
    };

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
                                    value={selectedTableType}
                                    onChange={handleTableTypeChange}
                                    disabled={disabled || syncInProgress}
                                >
                                    <option value="" disabled>Seleccionar</option>
                                    <option value="dimension">Tablas de dimensiones</option>
                                    <option value="fact">Tablas de hechos</option>
                                    <option value="work">Tablas de trabajo</option>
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
                                        {selectedTableType != "dimension" && (
                                            <label className="sync__radio">
                                                <input
                                                    type="radio"
                                                    name="syncType"
                                                    value="full"
                                                    checked={syncType === "full"}
                                                    onChange={handleSyncTypeChange}
                                                    disabled={disabled || syncInProgress}
                                                />
                                                Full
                                            </label>
                                        )}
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
                                    <p>{selectedTableType === "dimension" ? "Tablas de dimensiones" :
                                        selectedTableType === "fact" ? "Tablas de hechos" :
                                            selectedTableType === "work" ? "Tablas de trabajo" :
                                                "Seleccione un tipo de tabla"}</p>

                                    {selectedTableType === "fact" && selectionType === "custom" && !loading && (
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
                                                                            {negocio.descripcion}
                                                                        </label>
                                                                    ))}
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                    <div className='sync_tables-filter-option2'>
                                                        <label className="sync_tables-filter-option2-name">Unidad</label>
                                                        <div tabIndex={0} onBlur={(e) => {
                                                            if (!e.currentTarget.contains(e.relatedTarget)) {
                                                                setIsUnitDropdownOpen(false);
                                                            }
                                                        }}>
                                                            <div
                                                                className={`sync_tables-filter-option2 ${(disabled || syncInProgress) ? 'disabled' : ''}`}
                                                                onClick={!disabled && !syncInProgress ? toggleUnitDropdown : undefined}
                                                            >
                                                                <div className="sync_tables-filter-select2">
                                                                    <label>{getSelectedUnitsText()}</label>
                                                                    <img src={imgFlecha} alt="" />
                                                                </div>
                                                            </div>
                                                            {isUnitDropdownOpen && !disabled && !syncInProgress && (
                                                                <div className="sync__tables-filter-all">
                                                                    <label>
                                                                        <input
                                                                            type="checkbox"
                                                                            checked={selectedUnits.length === unidades.length}
                                                                            onChange={handleSelectAllUnits}
                                                                        />
                                                                        Seleccionar todo
                                                                    </label>
                                                                    {unidades.map((unidad) => (
                                                                        <label key={unidad.id}>
                                                                            <input
                                                                                type="checkbox"
                                                                                checked={selectedUnits.some(selected => selected.id === unidad.id)}
                                                                                onChange={() => handleSelectUnit(unidad)}
                                                                            />
                                                                            {unidad.descripcion}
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
                                                            <span>{table.name}</span>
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
                                                            <span>{table.name}</span>
                                                        </label>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>)}
                                </div>
                            </div>
                        )}
                        <ModalProgress
                            title={'Sincronización en curso...'}
                            isOpen={modalOpenProgress}
                            progress={progress}
                            onClose={handleModalOpenCancel}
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
                        isOpen={isOpenModalCancel}
                        onClose={handleModalCloseCancel}
                        message="¿Deseas cancelar la sincronización que está en curso?"
                        textBtn1="Si"
                        textBtn2="No"
                        btn1={handleCancel}
                        btn2={handleModalCloseCancel}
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