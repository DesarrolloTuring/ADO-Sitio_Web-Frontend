import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from "framer-motion";
import Header from "../components/header";
import Sidebar from "../components/sidebar";
import { getJobs, getTablasExtraccion, getDimensiones, getFiltrosDimensiones, getAnios, getTipoExtraccionYCarga } from "../api/process";
import ModalMessage from "../components/modalMessage";
import ModalProgress from '../components/modalProgress';
import '../css/modal.css';
import { useProcess, PROCESS_MESSAGES } from '../hooks/contextProcess';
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

// Función helper para procesar y agrupar filtros por negocio
const processBusinessFilters = (filters) => {
    if (!filters || filters.length === 0) return [];
    
    // Primero, procesamos cada filtro individualmente
    const processedFilters = filters.map(filter => {
        // Eliminar espacios al inicio de la description
        const cleanDescription = filter.description.trim();
        
        return {
            ...filter,
            description: cleanDescription,
            originalDescription: filter.description // Mantener el original por si es necesario
        };
    });
    
    // Agrupar por negocio
    const businessGroups = {};
    processedFilters.forEach(filter => {
        const businessName = filter.negocio;
        if (!businessGroups[businessName]) {
            businessGroups[businessName] = {
                businessName,
                businessOrder: filter.negocio_order,
                filters: []
            };
        }
        businessGroups[businessName].filters.push(filter);
    });
    
    // Convertir a array y ordenar por negocio_order
    const sortedBusinessGroups = Object.values(businessGroups)
        .sort((a, b) => a.businessOrder - b.businessOrder);
    
    // Procesar filtros dentro de cada grupo para eliminar IDs duplicados de nombres iguales
    sortedBusinessGroups.forEach(group => {
        // Crear un mapa para encontrar duplicados por description
        const descriptionCount = {};
        group.filters.forEach(filter => {
            const desc = filter.description;
            descriptionCount[desc] = (descriptionCount[desc] || 0) + 1;
        });
        
        // Si hay nombres duplicados, mantener solo uno sin el ID
        const processedGroupFilters = [];
        const seenDescriptions = new Set();
        
        group.filters
            .sort((a, b) => a.order - b.order) // Ordenar por order dentro del grupo
            .forEach(filter => {
                const desc = filter.description;
                
                if (descriptionCount[desc] > 1) {
                    // Si hay duplicados, solo agregar el primero sin ID
                    if (!seenDescriptions.has(desc)) {
                        processedGroupFilters.push({
                            ...filter,
                            displayDescription: desc, // Sin ID para duplicados
                            isDuplicate: true
                        });
                        seenDescriptions.add(desc);
                    }
                    // Los demás duplicados se omiten
                } else {
                    // Si no hay duplicados, mostrar normalmente
                    processedGroupFilters.push({
                        ...filter,
                        displayDescription: desc,
                        isDuplicate: false
                    });
                }
            });
        
        group.filters = processedGroupFilters;
    });
    
    return sortedBusinessGroups;
};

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
            console.log("🔄 Cargando filtros al abrir dropdown para:", JSON.stringify(selectedDimension.nameDimension));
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
                                        {(() => {
                                            const businessGroups = processBusinessFilters(dimensionFilters);
                                            
                                            return businessGroups.map((businessGroup) => (
                                                <div key={businessGroup.businessName} className="mb-3">
                                                    {/* Separador con nombre del negocio */}
                                                    <div className="flex items-center mb-2">
                                                        <div className="flex-1 border-t border-gray-300"></div>
                                                        <span className="px-3 text-xs font-semibold text-gray-600 bg-gray-50 rounded-full">
                                                            {businessGroup.businessName}
                                                        </span>
                                                        <div className="flex-1 border-t border-gray-300"></div>
                                                    </div>
                                                    
                                                    {/* Filtros del negocio */}
                                                    {businessGroup.filters.map((filter) => (
                                                        <label key={filter.id} className="flex items-center p-2 hover:bg-gray-50 rounded cursor-pointer">
                                                            <input
                                                                type="checkbox"
                                                                checked={selectedFilters.some(selected => selected.id === filter.id)}
                                                                onChange={() => onSelectFilter(filter)}
                                                                className="w-4 h-4 accent-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                                                            />
                                                            <span className="ml-2 text-sm text-gray-700">
                                                                {filter.displayDescription}
                                                            </span>
                                                        </label>
                                                    ))}
                                                </div>
                                            ));
                                        })()}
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

// Nuevo componente compacto para filtros de múltiples dimensiones
const FilterDropdownCompact = React.memo(({ 
    selectedFilters, 
    availableFilters, 
    onSelectFilter, 
    onSelectAll, 
    disabled,
    dimensionId,
    dimensionName,
    loadingCache
}) => {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef(null);

    // Verificar si los filtros están cargando
    const isLoading = loadingCache && loadingCache.current && loadingCache.current.filters.has(dimensionName);
    const hasFilters = availableFilters.length > 0;
    const shouldShowLoading = isLoading && !hasFilters;

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };

        if (isOpen) {
            document.addEventListener('mousedown', handleClickOutside);
            return () => {
                document.removeEventListener('mousedown', handleClickOutside);
            };
        }
    }, [isOpen]);

    useEffect(() => {
        const handleEscapeKey = (event) => {
            if (event.key === 'Escape' && isOpen) {
                setIsOpen(false);
            }
        };

        if (isOpen) {
            document.addEventListener('keydown', handleEscapeKey);
            return () => {
                document.removeEventListener('keydown', handleEscapeKey);
            };
        }
    }, [isOpen]);

    const toggleDropdown = () => setIsOpen(prev => !prev);

    return (
        <div className="relative" ref={dropdownRef}>
            <button
                onClick={toggleDropdown}
                disabled={disabled || shouldShowLoading}
                className="w-full px-3 py-2 pl-8 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors duration-200 flex items-center justify-between disabled:bg-gray-50 disabled:cursor-not-allowed appearance-none cursor-pointer text-sm"
            >
                <FiFilter className="absolute left-2 top-1/2 transform -translate-y-1/2 w-3 h-3 text-gray-400" />
                <span className="text-left truncate pl-4">
                    {shouldShowLoading
                        ? "Cargando filtros..." 
                        : availableFilters.length === 0 
                        ? "Sin filtros disponibles"
                        : selectedFilters.length === 0 
                        ? "Seleccionar filtros" 
                        : selectedFilters.length === availableFilters.length
                        ? "Todos seleccionados"
                        : `${selectedFilters.length} seleccionados`
                    }
                </span>
                {isOpen ? 
                    <FiChevronUp className="w-3 h-3 text-gray-400 pointer-events-none" /> : 
                    <FiChevronDown className="w-3 h-3 text-gray-400 pointer-events-none" />
                }
            </button>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-48 overflow-y-auto"
                    >
                        <div className="p-2">
                            {shouldShowLoading ? (
                                <div className="flex items-center justify-center p-3">
                                    <LoadingSpinner />
                                    <span className="ml-2 text-xs text-gray-500">Cargando filtros...</span>
                                </div>
                            ) : availableFilters.length === 0 ? (
                                <div className="p-3 text-center text-xs text-gray-500">
                                    Sin filtros disponibles
                                </div>
                            ) : (
                                <>
                                    <label className="flex items-center p-2 hover:bg-gray-50 rounded cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={selectedFilters.length === availableFilters.length && availableFilters.length > 0}
                                            onChange={onSelectAll}
                                            className="w-3 h-3 accent-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                                        />
                                        <span className="ml-2 text-xs font-medium text-gray-900">Seleccionar todo</span>
                                    </label>
                                    <div className="border-t border-gray-100 mt-1 pt-1">
                                        {(() => {
                                            const businessGroups = processBusinessFilters(availableFilters);
                                            
                                            return businessGroups.map((businessGroup) => (
                                                <div key={businessGroup.businessName} className="mb-2">
                                                    {/* Separador con nombre del negocio */}
                                                    <div className="flex items-center mb-1">
                                                        <div className="flex-1 border-t border-gray-300"></div>
                                                        <span className="px-2 text-xs font-semibold text-gray-600 bg-gray-50 rounded-full">
                                                            {businessGroup.businessName}
                                                        </span>
                                                        <div className="flex-1 border-t border-gray-300"></div>
                                                    </div>
                                                    
                                                    {/* Filtros del negocio */}
                                                    {businessGroup.filters.map((filter) => (
                                                        <label key={filter.id} className="flex items-center p-2 hover:bg-gray-50 rounded cursor-pointer">
                                                            <input
                                                                type="checkbox"
                                                                checked={selectedFilters.some(selected => selected.id === filter.id)}
                                                                onChange={() => onSelectFilter(dimensionId, filter)}
                                                                className="w-3 h-3 accent-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                                                            />
                                                            <span className="ml-2 text-xs text-gray-700">
                                                                {filter.displayDescription}
                                                            </span>
                                                        </label>
                                                    ))}
                                                </div>
                                            ));
                                        })()}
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
FilterDropdownCompact.displayName = 'FilterDropdownCompact';

// Nuevo componente MultiSelectDimensions para consistencia con los demás selectores
const MultiSelectDimensions = React.memo(({ 
    dimensions, 
    selectedDimensions, 
    onDimensionToggle, 
    onSelectAllDimensions, 
    disabled, 
    icon: Icon,
    isDimensionDropdownOpen,
    setIsDimensionDropdownOpen,
    placeholder = "Seleccionar dimensiones"
}) => {
    const dropdownRef = useRef(null);

    const allDimensionsSelected = selectedDimensions.length === dimensions.length && dimensions.length > 0;

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsDimensionDropdownOpen(false);
            }
        };

        if (isDimensionDropdownOpen) {
            document.addEventListener('mousedown', handleClickOutside);
            return () => {
                document.removeEventListener('mousedown', handleClickOutside);
            };
        }
    }, [isDimensionDropdownOpen, setIsDimensionDropdownOpen]);

    useEffect(() => {
        const handleEscapeKey = (event) => {
            if (event.key === 'Escape' && isDimensionDropdownOpen) {
                setIsDimensionDropdownOpen(false);
            }
        };

        if (isDimensionDropdownOpen) {
            document.addEventListener('keydown', handleEscapeKey);
            return () => {
                document.removeEventListener('keydown', handleEscapeKey);
            };
        }
    }, [isDimensionDropdownOpen, setIsDimensionDropdownOpen]);

    const toggleDropdown = () => setIsDimensionDropdownOpen(prev => !prev);

    return (
        <div className="relative" ref={dropdownRef}>
            <button
                onClick={toggleDropdown}
                disabled={disabled || dimensions.length === 0}
                className="w-full px-4 py-3 pl-10 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors duration-200 flex items-center justify-between disabled:bg-gray-50 disabled:cursor-not-allowed appearance-none cursor-pointer"
            >
                {Icon && <Icon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />}
                <span className="text-left truncate pl-6">
                    {dimensions.length === 0 
                        ? "No hay dimensiones disponibles"
                        : selectedDimensions.length === 0 
                        ? placeholder
                        : allDimensionsSelected
                        ? "Todas las dimensiones"
                        : `${selectedDimensions.length} dimensiones seleccionadas`
                    }
                </span>
                {isDimensionDropdownOpen ? 
                    <FiChevronUp className="w-4 h-4 text-gray-400 pointer-events-none" /> : 
                    <FiChevronDown className="w-4 h-4 text-gray-400 pointer-events-none" />
                }
            </button>

            <AnimatePresence>
                {isDimensionDropdownOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto"
                    >
                        <div className="p-2">
                            {dimensions.length === 0 ? (
                                <div className="flex items-center justify-center p-4">
                                    <span className="text-sm text-gray-500">No hay dimensiones disponibles</span>
                                </div>
                            ) : (
                                <>
                                    <label className="flex items-center p-2 hover:bg-gray-50 rounded cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={allDimensionsSelected}
                                            onChange={onSelectAllDimensions}
                                            className="w-4 h-4 accent-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                                        />
                                        <span className="ml-2 text-sm font-medium text-gray-900">Seleccionar todas</span>
                                    </label>
                                    <div className="border-t border-gray-100 mt-2 pt-2">
                                        {dimensions.map((dimension) => (
                                            <label key={dimension.id} className="flex items-center p-2 hover:bg-gray-50 rounded cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    checked={selectedDimensions.some(selected => selected.id === dimension.id)}
                                                    onChange={() => onDimensionToggle(dimension)}
                                                    className="w-4 h-4 accent-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                                                />
                                                <span className="ml-2 text-sm text-gray-700">
                                                    {dimension.description}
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
MultiSelectDimensions.displayName = 'MultiSelectDimensions';

// Nuevo componente MultiSelectTables fuera del componente principal
const MultiSelectTables = React.memo(({ 
    tables, 
    selectedTables, 
    allTablesSelected, 
    onTableToggle, 
    onSelectAllTables, 
    disabled, 
    icon: Icon,
    isTableDropdownOpen,
    setIsTableDropdownOpen
}) => {
    const dropdownRef = useRef(null);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsTableDropdownOpen(false);
            }
        };

        if (isTableDropdownOpen) {
            document.addEventListener('mousedown', handleClickOutside);
            return () => {
                document.removeEventListener('mousedown', handleClickOutside);
            };
        }
    }, [isTableDropdownOpen, setIsTableDropdownOpen]);

    useEffect(() => {
        const handleEscapeKey = (event) => {
            if (event.key === 'Escape' && isTableDropdownOpen) {
                setIsTableDropdownOpen(false);
            }
        };

        if (isTableDropdownOpen) {
            document.addEventListener('keydown', handleEscapeKey);
            return () => {
                document.removeEventListener('keydown', handleEscapeKey);
            };
        }
    }, [isTableDropdownOpen, setIsTableDropdownOpen]);

    // Calcular el texto a mostrar
    const getDisplayText = () => {
        if (allTablesSelected) {
            return "Todas las tablas";
        }
        if (selectedTables.length === 0) {
            return "Seleccionar tablas";
        }
        if (selectedTables.length === 1) {
            return selectedTables[0].description;
        }
        return `${selectedTables.length} tablas seleccionadas`;
    };

    const toggleDropdown = () => {
        if (!disabled) {
            setIsTableDropdownOpen(!isTableDropdownOpen);
        }
    };

    return (
        <div className="relative" ref={dropdownRef}>
            {/* Botón selector que imita el estilo del FilterDropdownCompact */}
            <button
                type="button"
                onClick={toggleDropdown}
                disabled={disabled}
                className="w-full px-4 py-3 pl-10 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors duration-200 flex items-center justify-between disabled:bg-gray-50 disabled:cursor-not-allowed cursor-pointer text-left"
            >
                <span className="text-gray-900">
                    {getDisplayText()}
                </span>
                {isTableDropdownOpen ? 
                    <FiChevronUp className="w-4 h-4 text-gray-400 pointer-events-none" /> : 
                    <FiChevronDown className="w-4 h-4 text-gray-400 pointer-events-none" />
                }
            </button>
            
            {/* Ícono izquierdo */}
            {Icon && <Icon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />}

            {/* Dropdown con opciones - Solo se muestra cuando está abierto */}
            <AnimatePresence>
                {isTableDropdownOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto"
                    >
                        <div className="p-2">
                            {/* Opción "Todas las tablas" */}
                            <label className="flex items-center p-2 hover:bg-gray-50 rounded cursor-pointer border-b border-gray-100 mb-1">
                                <input
                                    type="checkbox"
                                    checked={allTablesSelected}
                                    onChange={onSelectAllTables}
                                    className="w-4 h-4 accent-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                                />
                                <div className="ml-3 flex-1">
                                    <span className="text-sm font-medium text-gray-900">
                                        Todas las tablas
                                    </span>
                                    <span className="ml-2 text-xs text-gray-500">
                                        ({tables.length})
                                    </span>
                                </div>
                            </label>

                            {/* Lista de tablas individuales */}
                            <div className="space-y-1">
                                {tables.map((table) => {
                                    const isSelected = selectedTables.some(t => t.id === table.id);
                                    const isChecked = allTablesSelected || isSelected;
                                    return (
                                        <label
                                            key={table.id}
                                            className="flex items-center p-2 hover:bg-gray-50 rounded cursor-pointer"
                                        >
                                            <input
                                                type="checkbox"
                                                checked={isChecked}
                                                onChange={() => onTableToggle(table)}
                                                className="w-4 h-4 accent-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                                            />
                                            <div className="ml-3 flex-1 min-w-0">
                                                <span className="text-sm text-gray-900 block truncate">
                                                    {table.description}
                                                </span>
                                            </div>
                                        </label>
                                    );
                                })}
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
});

// Dar nombre al componente para debugging
MultiSelectTables.displayName = 'MultiSelectTables';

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
    const [selectedTables, setSelectedTables] = useState([]); // Nuevo: Array para múltiples tablas
    const [allTablesSelected, setAllTablesSelected] = useState(false); // Nuevo: Para "todas las tablas"
    const [selectedDimension, setSelectedDimension] = useState(null);
    const [selectedFilters, setSelectedFilters] = useState([]);
    // Nuevos estados para soporte multi-dimensión
    const [selectedDimensionsWithFilters, setSelectedDimensionsWithFilters] = useState(new Map());
    const [currentDimensionFilters, setCurrentDimensionFilters] = useState(new Map());
    const [extractionType, setExtractionType] = useState({ id: null, description: "Default" });
    const [loadType, setLoadType] = useState({ id: null, description: "" });
    const [year, setYear] = useState("");
    const [selectedPeriods, setSelectedPeriods] = useState([]);
    
    // Estados de UI
    const [isFilterDropdownOpen, setIsFilterDropdownOpen] = useState(false);
    const [isTableDropdownOpen, setIsTableDropdownOpen] = useState(false); // Nuevo estado para dropdown de tablas
    const [isDimensionDropdownOpen, setIsDimensionDropdownOpen] = useState(false); // Nuevo estado para dropdown de dimensiones
    
    // Control de carga optimizado
    const isInitialized = useRef(false);
    const loadingCache = useRef({
        processData: new Set(),
        dimensions: new Set(),
        filters: new Set()
    });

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
                // console.log("✅ Años cargados:", anios.length);
            }

            // Procesar procesos
            if (procesosRes?.error) {
                handleError(procesosRes, "Error al cargar procesos");
                setProcess([]);
            } else {
                const procesos = procesosRes || [];
                setProcess(procesos);
                // console.log("✅ Procesos cargados:", procesos.length);
                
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
                                
                                // Cargar dimensiones para la primera tabla
                                // console.log("📊 Cargando dimensiones iniciales para tabla:", firstTable.description);
                                loadingCache.current.dimensions.add(firstTable.id);
                                
                                try {
                                    const dimensiones = await getDimensiones(firstTable.id);
                                    if (!dimensiones?.error) {
                                        const dims = dimensiones || [];
                                        setDimensions(dims);
                                        // console.log("✅ Dimensiones iniciales cargadas:", dims.length);
                                    }
                                } catch (error) {
                                    console.error("Error cargando dimensiones iniciales:", error);
                                }
                            }
                            // console.log("✅ Tablas cargadas:", tablas.length);
                        }
                        
                        // Procesar tipos
                        if (tiposRes?.error) {
                            handleError(tiposRes, "Error al cargar tipos");
                        } else {
                            setExtractionOptions(tiposRes.tipos || []);
                            setLoadOptions(tiposRes.tiposCarga || []);
                            if (tiposRes.tipos?.length > 0) setExtractionType(tiposRes.tipos[0]);
                            if (tiposRes.tiposCarga?.length > 0) setLoadType(tiposRes.tiposCarga[0]);
                            // console.log("✅ Tipos cargados - Extracción:", tiposRes.tipos?.length, "Carga:", tiposRes.tiposCarga?.length);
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

    // Nueva función para cargar dimensiones de múltiples tablas
    const loadDimensionsForMultipleTables = useCallback(async (tables) => {
        if (!tables || tables.length === 0) {
            setDimensions([]);
            return;
        }

        console.log("📊 Cargando dimensiones para múltiples tablas:", tables.map(t => t.description));
        
        try {
            const allDimensions = new Map(); // Usar Map para evitar duplicados por nameDimension
            
            for (const table of tables) {
                try {
                    const dimensiones = await getDimensiones(table.id);
                    if (dimensiones && !dimensiones.error && dimensiones.length > 0) {
                        dimensiones.forEach(dimension => {
                            // Usar nameDimension como clave única para evitar duplicados
                            allDimensions.set(dimension.nameDimension, dimension);
                        });
                    }
                } catch (error) {
                    console.warn(`Error cargando dimensiones para tabla ${table.description}:`, error);
                }
            }

            const uniqueDimensions = Array.from(allDimensions.values());
            setDimensions(uniqueDimensions);
            console.log(`✅ Dimensiones únicas cargadas: ${uniqueDimensions.length} items`);
            
        } catch (error) {
            console.error("Error en loadDimensionsForMultipleTables:", error);
            handleError(error, "Error al cargar las dimensiones");
            setDimensions([]);
        }
    }, [handleError]);

    const loadFilters = useCallback(async (dimensionName, dimensionId = null) => {
        if (!dimensionName) return;

        // Verificar si ya está en cache o cargado
        const cacheKey = dimensionName;
        if (loadingCache.current.filters.has(cacheKey)) {
            console.log("📋 Filtros ya en proceso de carga para:", dimensionName);
            return;
        }

        // Verificar si ya están cargados en currentDimensionFilters
        if (currentDimensionFilters.has(dimensionName) && currentDimensionFilters.get(dimensionName).length > 0) {
            console.log("📋 Filtros ya disponibles en estado para:", dimensionName);
            return;
        }

        console.log("🔍 Cargando filtros para dimensión:", dimensionName);
        
        // Marcar como cargando ANTES de hacer la llamada
        loadingCache.current.filters.add(cacheKey);
        
        // Limpiar filtros anteriores de la dimensión actual solo si es la única dimensión seleccionada
        if (!dimensionId) {
            setDimensionFilters([]);
            setSelectedFilters([]);
        }

        try {
            const filtros = await getFiltrosDimensiones(dimensionName);
            if (filtros?.error) {
                console.error("Error cargando filtros");
                handleError(filtros, "Error al cargar filtros");
                
                // Si es para una dimensión específica, limpiar solo esa
                if (dimensionId) {
                    const newCurrentFilters = new Map(currentDimensionFilters);
                    newCurrentFilters.set(dimensionName, []);
                    setCurrentDimensionFilters(newCurrentFilters);
                } else {
                    setDimensionFilters([]);
                }
            } else {
                const filters = filtros || [];
                
                // Si es para una dimensión específica (multi-selección)
                if (dimensionId) {
                    setCurrentDimensionFilters(prevFilters => {
                        const newCurrentFilters = new Map(prevFilters);
                        newCurrentFilters.set(dimensionName, filters);
                        return newCurrentFilters;
                    });
                } else {
                    // Compatibilidad con selección única
                    setDimensionFilters(filters);
                }
                
                // console.log("✅ Filtros cargados:", filters);
            }
        } catch (error) {
            console.error("Error en loadFilters:", error);
            if (dimensionId) {
                setCurrentDimensionFilters(prevFilters => {
                    const newCurrentFilters = new Map(prevFilters);
                    newCurrentFilters.set(dimensionName, []);
                    return newCurrentFilters;
                });
            } else {
                setDimensionFilters([]);
                setSelectedFilters([]);
            }
        } finally {
            // SIEMPRE remover del cache al final, sin importar si fue exitoso o no
            loadingCache.current.filters.delete(cacheKey);
        }
    }, [handleError, currentDimensionFilters]); // Remover dimensionFilters.length de las dependencias

    // Handlers optimizados - SIN React.unstable_batchedUpdates que estaba causando problemas
    const handleProcessChange = useCallback((e) => {
        const selectedId = e.target.value;
        if (selectedId) {
            const selected = process.find(proc => proc.id.toString() === selectedId.toString());
            if (selected && selected.id !== selectedProcess?.id) {
                // console.log("🔄 Cambiando proceso a:", selected.description);
                
                setSelectedProcess(selected);
                setSelectedTables([]); // Limpiar tablas múltiples
                setAllTablesSelected(false); // Limpiar "todas las tablas"
                setSelectedDimension(null);
                setDimensions([]);
                setDimensionFilters([]);
                setSelectedFilters([]);
                // Limpiar estados multi-dimensión
                setSelectedDimensionsWithFilters(new Map());
                setCurrentDimensionFilters(new Map());
                setIsFilterDropdownOpen(false); // Cerrar dropdown
                setIsTableDropdownOpen(false); // Cerrar dropdown de tablas
                setIsDimensionDropdownOpen(false); // Cerrar dropdown de dimensiones
                
                loadProcessData(selected.id);
            }
        }
    }, [process, selectedProcess?.id, loadProcessData]);

    // Nuevo handler para seleccionar/deseleccionar una tabla individual
    const handleTableToggle = useCallback(async (table) => {
        console.log("🔄 Toggleando tabla:", table.description);
        
        let updatedTables;
        
        if (allTablesSelected) {
            // Si todas las tablas están seleccionadas y el usuario deselecciona una:
            // 1. Cambiar allTablesSelected a false
            // 2. Agregar todas las tablas EXCEPTO la que se deseleccionó
            setAllTablesSelected(false);
            updatedTables = tablasExtraccion.filter(t => t.id !== table.id);
            setSelectedTables(updatedTables);
            console.log("🔄 Deseleccionando tabla de 'todas las tablas':", table.description);
        } else {
            // Lógica normal cuando allTablesSelected es false
            const isCurrentlySelected = selectedTables.some(t => t.id === table.id);
            
            if (isCurrentlySelected) {
                // Remover tabla de la selección
                updatedTables = selectedTables.filter(t => t.id !== table.id);
                setSelectedTables(updatedTables);
                setAllTablesSelected(false);
            } else {
                // Agregar tabla a la selección
                updatedTables = [...selectedTables, table];
                setSelectedTables(updatedTables);
                
                // Verificar si ahora están todas seleccionadas
                if (updatedTables.length === tablasExtraccion.length) {
                    setAllTablesSelected(true);
                }
            }
        }
        
        // Limpiar estados relacionados con dimensiones cuando cambia la selección de tablas
        setSelectedDimension(null);
        setDimensions([]);
        setDimensionFilters([]);
        setSelectedFilters([]);
        setSelectedDimensionsWithFilters(new Map());
        setCurrentDimensionFilters(new Map());
        
        // Limpiar cache de dimensiones y filtros
        loadingCache.current.dimensions.clear();
        loadingCache.current.filters.clear();
        
        // Cargar dimensiones para las tablas seleccionadas
        if (updatedTables.length > 0) {
            await loadDimensionsForMultipleTables(updatedTables);
        }
    }, [selectedTables, tablasExtraccion, allTablesSelected, loadDimensionsForMultipleTables]);

    // Nuevo handler para "todas las tablas"
    const handleSelectAllTables = useCallback(async () => {
        console.log("🔄 Toggleando: todas las tablas");
        
        if (allTablesSelected) {
            // Deseleccionar todas
            setSelectedTables([]);
            setAllTablesSelected(false);
        } else {
            // Seleccionar todas
            setSelectedTables([...tablasExtraccion]);
            setAllTablesSelected(true);
        }
        
        // Limpiar estados relacionados
        setSelectedDimension(null);
        setDimensions([]);
        setDimensionFilters([]);
        setSelectedFilters([]);
        setSelectedDimensionsWithFilters(new Map());
        setCurrentDimensionFilters(new Map());
        
        // Limpiar cache
        loadingCache.current.dimensions.clear();
        loadingCache.current.filters.clear();
        
        // Cargar dimensiones para todas las tablas si se seleccionan todas
        if (!allTablesSelected && tablasExtraccion.length > 0) {
            await loadDimensionsForMultipleTables(tablasExtraccion);
        }
    }, [allTablesSelected, tablasExtraccion, loadDimensionsForMultipleTables]);

    // Nueva función para manejar la selección múltiple de dimensiones
    const handleDimensionToggle = useCallback((dimension) => {
        console.log("🔄 Toggling dimensión:", dimension.description);
        
        // Verificar si la dimensión ya está seleccionada
        if (selectedDimensionsWithFilters.has(dimension.id)) {
            // Remover dimensión
            console.log("🗑️ Removiendo dimensión:", dimension.description);
            const newSelectedDimensions = new Map(selectedDimensionsWithFilters);
            newSelectedDimensions.delete(dimension.id);
            setSelectedDimensionsWithFilters(newSelectedDimensions);
        } else {
            // Agregar dimensión
            console.log("➕ Agregando dimensión:", dimension.description);
            const newSelectedDimensions = new Map(selectedDimensionsWithFilters);
            newSelectedDimensions.set(dimension.id, {
                dimension: dimension,
                filters: []
            });
            setSelectedDimensionsWithFilters(newSelectedDimensions);

            // Cargar filtros para esta dimensión si no están cargados
            if (!currentDimensionFilters.has(dimension.nameDimension)) {
                loadFilters(dimension.nameDimension, dimension.id);
            }
        }
    }, [selectedDimensionsWithFilters, currentDimensionFilters, loadFilters]);

    // Nueva función para seleccionar todas las dimensiones
    const handleSelectAllDimensions = useCallback(() => {
        const availableDimensions = dimensions.filter(d => !selectedDimensionsWithFilters.has(d.id));
        
        if (availableDimensions.length === 0) {
            // Si todas están seleccionadas, deseleccionar todas
            console.log("🗑️ Deseleccionando todas las dimensiones");
            setSelectedDimensionsWithFilters(new Map());
        } else {
            // Seleccionar todas las dimensiones disponibles
            console.log("✅ Seleccionando todas las dimensiones disponibles");
            const newSelectedDimensions = new Map(selectedDimensionsWithFilters);
            
            availableDimensions.forEach(dimension => {
                newSelectedDimensions.set(dimension.id, {
                    dimension: dimension,
                    filters: []
                });
                
                // Cargar filtros para cada dimensión si no están cargados
                if (!currentDimensionFilters.has(dimension.nameDimension)) {
                    loadFilters(dimension.nameDimension, dimension.id);
                }
            });
            
            setSelectedDimensionsWithFilters(newSelectedDimensions);
        }
    }, [dimensions, selectedDimensionsWithFilters, currentDimensionFilters, loadFilters]);

    // Nueva función para remover una dimensión
    const handleRemoveDimension = useCallback((dimensionId) => {
        console.log("🗑️ Removiendo dimensión:", dimensionId);
        
        const newSelectedDimensions = new Map(selectedDimensionsWithFilters);
        const dimensionData = newSelectedDimensions.get(dimensionId);
        
        if (dimensionData) {
            newSelectedDimensions.delete(dimensionId);
            setSelectedDimensionsWithFilters(newSelectedDimensions);
            
            // También remover los filtros de cache si no hay otras dimensiones usando la misma
            const dimensionName = dimensionData.dimension.nameDimension;
            const stillUsed = Array.from(newSelectedDimensions.values()).some(
                item => item.dimension.nameDimension === dimensionName
            );
            
            if (!stillUsed) {
                const newCurrentFilters = new Map(currentDimensionFilters);
                newCurrentFilters.delete(dimensionName);
                setCurrentDimensionFilters(newCurrentFilters);
                loadingCache.current.filters.delete(dimensionName);
            }
        }
    }, [selectedDimensionsWithFilters, currentDimensionFilters]);

    // Nueva función para manejar selección de filtros por dimensión
    const handleSelectFilterForDimension = useCallback((dimensionId, filter) => {
        console.log("🔄 Cambiando filtro para dimensión:", dimensionId, filter);
        
        const newSelectedDimensions = new Map(selectedDimensionsWithFilters);
        const dimensionData = newSelectedDimensions.get(dimensionId);
        
        if (dimensionData) {
            const currentFilters = dimensionData.filters;
            const isSelected = currentFilters.some(f => f.id === filter.id);
            
            const updatedFilters = isSelected
                ? currentFilters.filter(f => f.id !== filter.id)
                : [...currentFilters, filter];
            
            newSelectedDimensions.set(dimensionId, {
                ...dimensionData,
                filters: updatedFilters
            });
            
            setSelectedDimensionsWithFilters(newSelectedDimensions);
        }
    }, [selectedDimensionsWithFilters]);

    // Nueva función para seleccionar todos los filtros de una dimensión
    const handleSelectAllFiltersForDimension = useCallback((dimensionId) => {
        console.log("✅ Seleccionando todos los filtros para dimensión:", dimensionId);
        
        const newSelectedDimensions = new Map(selectedDimensionsWithFilters);
        const dimensionData = newSelectedDimensions.get(dimensionId);
        
        if (dimensionData) {
            const dimensionName = dimensionData.dimension.nameDimension;
            const availableFilters = currentDimensionFilters.get(dimensionName) || [];
            const currentFilters = dimensionData.filters;
            
            const updatedFilters = currentFilters.length === availableFilters.length
                ? [] // Si todos están seleccionados, deseleccionar todos
                : [...availableFilters]; // Si no todos están seleccionados, seleccionar todos
            
            newSelectedDimensions.set(dimensionId, {
                ...dimensionData,
                filters: updatedFilters
            });
            
            setSelectedDimensionsWithFilters(newSelectedDimensions);
        }
    }, [selectedDimensionsWithFilters, currentDimensionFilters]);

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
        
        // Nueva validación para múltiples tablas
        if (!allTablesSelected && selectedTables.length === 0) {
            setLocalMessage("Tienes que seleccionar al menos una tabla para realizar la ejecución.");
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
        
        // Validación para múltiples dimensiones
        if (selectedDimensionsWithFilters.size > 0) {
            // Verificar que todas las dimensiones tengan al menos un filtro seleccionado
            const dimensionsWithoutFilters = [];
            for (const [, dimensionData] of selectedDimensionsWithFilters) {
                if (dimensionData.filters.length === 0) {
                    dimensionsWithoutFilters.push(dimensionData.dimension.description);
                }
            }
            
            if (dimensionsWithoutFilters.length > 0) {
                setLocalMessage(`Tienes que seleccionar al menos un filtro para las dimensiones: ${dimensionsWithoutFilters.join(', ')}`);
                setModalMessageOpen(true);
                return;
            }
        }
        
        // Compatibilidad con selección única de dimensión
        if (selectedDimension && selectedFilters.length === 0) {
            setLocalMessage("Tienes que seleccionar al menos un filtro por dimensión para realizar la ejecución.");
            setModalMessageOpen(true);
            return;
        }

        // Preparar datos para envío
        let finalSelectedDimensions = [];
        let finalSelectedFilters = [];
        let dimensionFilterMapping = [];

        if (selectedDimensionsWithFilters.size > 0) {
            // Usar datos de múltiples dimensiones - crear estructura más detallada
            finalSelectedDimensions = Array.from(selectedDimensionsWithFilters.values()).map(item => item.dimension);
            finalSelectedFilters = Array.from(selectedDimensionsWithFilters.values()).flatMap(item => item.filters);
            
            // Crear mapeo detallado de dimensión -> filtros para el backend
            dimensionFilterMapping = Array.from(selectedDimensionsWithFilters.entries()).map(([id, data]) => ({
                dimensionId: id,
                dimension: data.dimension,
                filters: data.filters,
                dimensionName: data.dimension.nameDimension,
                dimensionDescription: data.dimension.description
            }));
            
            console.log("📊 Enviando datos de múltiples dimensiones:", {
                totalDimensions: finalSelectedDimensions.length,
                totalFilters: finalSelectedFilters.length,
                mapping: dimensionFilterMapping
            });
        } else if (selectedDimension) {
            // Compatibilidad con selección única
            finalSelectedDimensions = [selectedDimension];
            finalSelectedFilters = selectedFilters;
            
            // Crear estructura compatible para selección única
            dimensionFilterMapping = [{
                dimensionId: selectedDimension.id,
                dimension: selectedDimension,
                filters: selectedFilters,
                dimensionName: selectedDimension.nameDimension,
                dimensionDescription: selectedDimension.description
            }];
            
            console.log("📊 Enviando datos de dimensión única:", {
                dimension: selectedDimension.description,
                filters: selectedFilters.length
            });
        }

        // Preparar tablas para envío
        let finalSelectedTables;
        if (allTablesSelected) {
            finalSelectedTables = "todas";
        } else {
            finalSelectedTables = selectedTables;
        }

        const data = {
            clientId: user.email,
            selectedProcess,
            selectedTable: finalSelectedTables,
            extractionType,
            loadType,
            // Mantener compatibilidad con formato anterior
            selectedDimension: finalSelectedDimensions.length === 1 ? finalSelectedDimensions[0] : finalSelectedDimensions,
            selectedFilters: finalSelectedFilters,
            // Nuevo formato con mapeo detallado
            selectedDimensionsWithFilters: dimensionFilterMapping,
            // Indicador de si es multi-dimensión
            isMultiDimension: selectedDimensionsWithFilters.size > 1,
            selectedPeriods,
            year,
        };

        console.log("🚀 Datos finales enviados al proceso:", data);
        await startProcess(data);
    }, [user.email, selectedProcess, allTablesSelected, selectedTables, extractionType, loadType, selectedDimension, selectedFilters, selectedDimensionsWithFilters, selectedPeriods, year, startProcess]);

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
        setIsDimensionDropdownOpen(false); // Cerrar dropdown de dimensiones
        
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
        setIsDimensionDropdownOpen(false); // Cerrar dropdown de dimensiones
    }, [loadOptions]);

    const handlePeriodChange = useCallback((period) => {
        setSelectedPeriods((prev) =>
            prev.includes(period.id)
                ? prev.filter((id) => id !== period.id)
                : [...prev, period.id]
        );
        setIsFilterDropdownOpen(false); // Cerrar dropdown
        setIsDimensionDropdownOpen(false); // Cerrar dropdown de dimensiones
    }, []);

    // Valores calculados memoizados
    const hasProcesses = useMemo(() => process.length > 0, [process.length]);
    const hasTablas = useMemo(() => tablasExtraccion.length > 0, [tablasExtraccion.length]);
    const hasDimensions = useMemo(() => dimensions.length > 0, [dimensions.length]);
    const showFiltersSection = useMemo(() => 
        selectedProcess && (allTablesSelected || selectedTables.length > 0) && extractionType.description !== 'Default',
        [selectedProcess, allTablesSelected, selectedTables.length, extractionType.description]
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

    // Nuevo componente para mostrar las dimensiones seleccionadas con sus filtros
    const SelectedDimensionsList = useMemo(() => ({ selectedDimensionsWithFilters, currentDimensionFilters, onRemoveDimension, onSelectFilter, onSelectAllFilters, disabled, loadingCache }) => (
        <div className="space-y-3">
            {Array.from(selectedDimensionsWithFilters.entries()).map(([dimensionId, dimensionData]) => {
                const availableFilters = currentDimensionFilters.get(dimensionData.dimension.nameDimension) || [];
                const selectedFiltersForDimension = dimensionData.filters;
                
                return (
                    <div key={dimensionId} className="border border-gray-200 rounded-lg p-3 bg-gray-50">
                        <div className="flex items-center justify-between mb-2">
                            <h4 className="font-medium text-gray-900 flex items-center text-sm">
                                <FiLayers className="w-4 h-4 mr-2 text-gray-400" />
                                {dimensionData.dimension.description}
                            </h4>
                            <button
                                onClick={() => onRemoveDimension(dimensionId)}
                                disabled={disabled}
                                className="text-gray-500 hover:text-red-500 disabled:opacity-50 disabled:cursor-not-allowed p-1 rounded hover:bg-red-50 transition-colors"
                                title="Remover dimensión"
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>
                        
                        <div className="space-y-2">
                            <div className="text-xs text-gray-600">
                                Filtros seleccionados: {selectedFiltersForDimension.length} de {availableFilters.length}
                            </div>
                            
                            <FilterDropdownCompact
                                selectedFilters={selectedFiltersForDimension}
                                availableFilters={availableFilters}
                                onSelectFilter={onSelectFilter}
                                onSelectAll={() => onSelectAllFilters(dimensionId)}
                                disabled={disabled}
                                dimensionId={dimensionId}
                                dimensionName={dimensionData.dimension.nameDimension}
                                currentDimensionFilters={currentDimensionFilters}
                                loadingCache={loadingCache}
                            />
                        </div>
                    </div>
                );
            })}
        </div>
    ), []);
    
    // Dar nombre al componente para debugging
    SelectedDimensionsList.displayName = 'SelectedDimensionsList';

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
                                                    Tablas de extracción
                                                </label>
                                                {hasTablas ? (
                                                    <MultiSelectTables
                                                        tables={tablasExtraccion}
                                                        selectedTables={selectedTables}
                                                        allTablesSelected={allTablesSelected}
                                                        onTableToggle={handleTableToggle}
                                                        onSelectAllTables={handleSelectAllTables}
                                                        disabled={disabled || ProcessInProgress}
                                                        icon={FiDatabase}
                                                        isTableDropdownOpen={isTableDropdownOpen}
                                                        setIsTableDropdownOpen={setIsTableDropdownOpen}
                                                    />
                                                ) : (
                                                    <div className="flex justify-center py-4">
                                                        {isSecondaryLoading ? <LoadingSpinner /> : <p className="text-gray-500 text-sm">No hay tablas disponibles</p>}
                                                    </div>
                                                )}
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
                                                            setIsDimensionDropdownOpen(false);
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
                                                        setIsDimensionDropdownOpen(false);
                                                        
                                                        if (option.description === "Default") {
                                                            setSelectedDimension(null);
                                                            setSelectedFilters([]);
                                                            // Limpiar estados multi-dimensión
                                                            setSelectedDimensionsWithFilters(new Map());
                                                            setCurrentDimensionFilters(new Map());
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
                                                <MultiSelectDimensions
                                                    dimensions={hasDimensions ? dimensions : []}
                                                    selectedDimensions={Array.from(selectedDimensionsWithFilters.values()).map(item => item.dimension)}
                                                    onDimensionToggle={handleDimensionToggle}
                                                    onSelectAllDimensions={handleSelectAllDimensions}
                                                    disabled={disabled || ProcessInProgress || !hasDimensions}
                                                    icon={FiLayers}
                                                    isDimensionDropdownOpen={isDimensionDropdownOpen}
                                                    setIsDimensionDropdownOpen={setIsDimensionDropdownOpen}
                                                    placeholder={hasDimensions ? "Seleccionar dimensiones" : "No hay dimensiones disponibles"}
                                                />
                                            </div>

                                            {/* Mostrar dimensiones seleccionadas */}
                                            {selectedDimensionsWithFilters.size > 0 && (
                                                <div>
                                                    <label className="block text-sm font-medium text-gray-700 mb-3">
                                                        Dimensiones Seleccionadas ({selectedDimensionsWithFilters.size})
                                                    </label>
                                                    <SelectedDimensionsList
                                                        selectedDimensionsWithFilters={selectedDimensionsWithFilters}
                                                        currentDimensionFilters={currentDimensionFilters}
                                                        onRemoveDimension={handleRemoveDimension}
                                                        onSelectFilter={handleSelectFilterForDimension}
                                                        onSelectAllFilters={handleSelectAllFiltersForDimension}
                                                        disabled={disabled || ProcessInProgress}
                                                        loadingCache={loadingCache}
                                                    />
                                                </div>
                                            )}

                                            {/* Mostrar mensaje si no hay dimensiones seleccionadas */}
                                            {selectedDimensionsWithFilters.size === 0 && hasDimensions && (
                                                <div className="text-center py-6 text-gray-500 border-2 border-dashed border-gray-200 rounded-lg">
                                                    <FiFilter className="w-8 h-8 mx-auto mb-2 opacity-50" />
                                                    <p className="text-sm">
                                                        Selecciona una o más dimensiones para aplicar filtros
                                                    </p>
                                                </div>
                                            )}

                                            {/* Compatibilidad con selección única (mantener por si acaso) */}
                                            {selectedDimension && selectedDimensionsWithFilters.size === 0 && (
                                                <div>
                                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                                        Filtros por dimensión (Modo único)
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
                        {(allTablesSelected || selectedTables.length > 0) && !ProcessInProgress && (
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
                        textBtn1={localMessage === PROCESS_MESSAGES.STARTING ? undefined : "Aceptar"}
                        btn1={localMessage === PROCESS_MESSAGES.STARTING ? undefined : handleModalCloseMessage}
                        isOpen={modalMessageOpen}
                        onClose={localMessage === PROCESS_MESSAGES.STARTING ? undefined : handleModalCloseMessage}
                        allowBackgroundClose={localMessage !== PROCESS_MESSAGES.STARTING}
                    />
                    <ModalProgress
                        title={'Proceso en ejecución...'}
                        isOpen={modalOpenProgress}
                        style={{ zIndex: 10000 }}
                        className="fixed inset-0 z-50"
                    />
                </main>
            </div>
        </div>
    );
};

export default ExecuteProcess;