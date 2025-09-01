import { FiChevronDown } from 'react-icons/fi';

const CustomSelect = ({ value, onChange, options, placeholder, disabled, icon: Icon, size = "medium" }) => {
    const sizeClasses = {
        small: "h-9",
        medium: "h-10",
        large: "h-11"
    };

    return (
        <div className="relative">
            <select
                value={value}
                onChange={onChange}
                disabled={disabled}
                className={`w-full px-4 ${sizeClasses[size]} pl-10 pr-10 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors duration-200 text-sm text-gray-900 disabled:bg-gray-50 disabled:cursor-not-allowed appearance-none`}
            >
                {placeholder && (
                    <option value="" disabled>
                        {placeholder}
                    </option>
                )}
                {options.map((option) => (
                    <option key={option.id} value={option.id}>
                        {option.descripcion || option.name}
                    </option>
                ))}
            </select>
            {Icon && (
                <Icon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            )}
            <FiChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
        </div>
    );
};

export default CustomSelect;