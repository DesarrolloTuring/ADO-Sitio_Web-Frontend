export const Card = ({
  children,
  className = "",
  icon: Icon,
  title,
  subtitle,
}) => (
  <div
    className={`bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-all duration-200 ${className}`}
  >
    {(title || Icon) && (
      <div className="flex items-center gap-3 mb-4 pb-3 border-b border-gray-100">
        {Icon && <Icon className="w-4 h-4 text-indigo-600" />}
        <div>
          {title && (
            <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
          )}
          {subtitle && <p className="text-sm text-gray-500">{subtitle}</p>}
        </div>
      </div>
    )}
    {children}
  </div>
);
