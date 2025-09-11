export const TabButton = ({ active, onClick, icon: Icon, children }) => (
  <button
    onClick={onClick}
    className={`flex items-center gap-2 px-6 py-3 font-semibold text-sm rounded-lg transition-all duration-200 ${
      active
        ? "bg-purple-700 text-white shadow-lg"
        : "text-gray-600 hover:text-purple-700 hover:bg-indigo-50"
    }`}
  >
    <Icon className="w-4 h-4" />
    {children}
  </button>
);
