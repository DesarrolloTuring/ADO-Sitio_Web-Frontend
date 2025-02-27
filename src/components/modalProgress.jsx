import React from 'react';

const ModalProgress = ({ title,isOpen, progress, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="absolute bottom-1 left-0 right-0 mx-auto w-[600px] max-w-[90%]">
      <div className="bg-white rounded-xl shadow-lg p-2 border border-gray-300">
        <div className="flex flex-col gap-1">
          {/* Header */}
          <p className="text-gray-800 font-semibold text-sm">{title}</p>

          {/* Progress bar + Cancel button */}
          <div className="flex items-center justify-between">
            {/* Progress bar container */}
            <div className="relative flex-1 h-6 bg-gray-300 rounded-full overflow-hidden">
              {/* Progress bar */}
              <div 
                className="h-full bg-purple-700 rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              ></div>
              <span className="absolute left-2 top-1/2 transform -translate-y-1/2 text-white text-sm font-semibold">
                {progress}%
              </span>
            </div>

            {/* Cancel button */}
            <button
              onClick={onClose}
              className="ml-4 bg-red-500 hover:bg-red-600 text-white text-sm font-bold py-1 px-4 rounded-lg transition-all"
            >
              Cancelar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ModalProgress;

