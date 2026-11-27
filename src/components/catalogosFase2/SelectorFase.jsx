/* eslint-disable react/prop-types */
// Selector Fase 1 | Fase 2 del Administrador de catálogos.
const SelectorFase = ({ fase, onCambiar }) => (
    <div className="inline-flex bg-gray-100 rounded-xl p-1 gap-1 mb-5">
        {[1, 2].map((n) => (
            <button
                key={n}
                type="button"
                onClick={() => onCambiar(n)}
                className={`px-6 py-2 rounded-lg text-sm font-semibold transition-colors duration-200 ${fase === n ? 'bg-white text-purple-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
            >
                Fase {n}
            </button>
        ))}
    </div>
);

export default SelectorFase;
