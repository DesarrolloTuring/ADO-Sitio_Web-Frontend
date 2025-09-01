import React, { useState, useEffect, useRef } from 'react';
import { FiChevronDown } from 'react-icons/fi';

const MultiSelect = ({ options = [], selectedValues = [], onChange, placeholder = 'Seleccionar', icon: Icon, disabled = false, size = "medium" }) => {
    const [isOpen, setIsOpen] = useState(false);
    const selectRef = useRef(null);
    const sizeClasses = {
        small: "h-9",
        medium: "h-10",
        large: "h-11"
    };

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (selectRef.current && !selectRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleSelectAll = () => {
        if (selectedValues.length === options.length) {
            onChange([]);
        } else {
            onChange(options.map(option => option.id));
        }
    };

    const handleSelectOption = (optionId) => {
        const newSelected = selectedValues.includes(optionId)
            ? selectedValues.filter(id => id !== optionId)
            : [...selectedValues, optionId];
        onChange(newSelected);
    };

    const getSelectedText = () => {
        if (selectedValues.length === 0) return placeholder;
        if (selectedValues.length === options.length && options.length > 0) return 'Todos seleccionados';
        const text = selectedValues
            .map(id => options.find(option => option.id === id)?.descripcion)
            .filter(Boolean)
            .join(', ');
        return text.length > 15 ? `${text.slice(0, 12)}… (${selectedValues.length})` : text;
    };

    // Ensure options is an array
    const safeOptions = Array.isArray(options) ? options : [];

    return (
        <div className="relative" ref={selectRef} data-dropdown="multi-select">
            <button
                type="button"
                onClick={() => !disabled && setIsOpen(!isOpen)}
                disabled={disabled}
                className={`w-full px-4 ${sizeClasses[size]} ${Icon ? 'pl-10' : 'pl-4'} bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors duration-200 text-left text-sm text-gray-900 disabled:bg-gray-50 disabled:cursor-not-allowed`}
            >
                <span className="block truncate">{getSelectedText()}</span>
            </button>
            {Icon && (
                <Icon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            )}
            <FiChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />

            {isOpen && !disabled && (
                <div className="absolute z-10 mt-1 w-full bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                    <div className="p-2">
                        {safeOptions.length > 0 && (
                            <label className="flex items-center p-2 hover:bg-gray-50 rounded cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={selectedValues.length === safeOptions.length && safeOptions.length > 0}
                                    onChange={handleSelectAll}
                                    disabled={disabled}
                                    className="w-4 h-4 min-w-[1rem] min-h-[1rem] flex-shrink-0 accent-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                                />
                                <span className="ml-3 text-sm font-medium text-gray-900">Seleccionar todo</span>
                            </label>
                        )}
                        {safeOptions.length === 0 ? (
                            <div className="p-2 text-sm text-gray-500">No hay opciones disponibles</div>
                        ) : (
                            safeOptions.map((option) => (
                                <label
                                    key={option.id}
                                    className="flex items-center p-2 hover:bg-gray-50 rounded cursor-pointer"
                                >
                                    <input
                                        type="checkbox"
                                        checked={selectedValues.includes(option.id)}
                                        onChange={() => handleSelectOption(option.id)}
                                        disabled={disabled}
                                        className="w-4 h-4 min-w-[1rem] min-h-[1rem] flex-shrink-0 accent-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                                    />
                                    <span className="ml-3 text-sm text-gray-900">{option.descripcion}</span>
                                </label>
                            ))
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default MultiSelect;