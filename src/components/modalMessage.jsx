import '../css/modalMessage.css';
import xss from 'xss';
import { motion, AnimatePresence } from 'framer-motion';
import { FiX, FiAlertCircle, FiCheckCircle, FiInfo } from 'react-icons/fi';
import { createPortal } from 'react-dom';

const ModalMessage = ({ 
    message, 
    textBtn1, 
    textBtn2, 
    btn1, 
    btn2, 
    isOpen, 
    onClose, 
    colorBtn2, 
    disable,
    type = 'info', // 'info', 'success', 'warning', 'error'
    allowBackgroundClose = true
}) => {
    if (!isOpen) return null;

    const handleBackgroundClick = (e) => {
        if (e.target === e.currentTarget && !disable && allowBackgroundClose && onClose) {
            onClose();
        }
    };

    const createMarkup = (htmlString) => {
        if (typeof htmlString !== 'string') return { __html: '' };
        const clean = xss(htmlString, {
            whiteList: {
                br: [],
                strong: []
            },
            stripIgnoreTag: true,
            stripIgnoreTagBody: ['script']
        });
        return { __html: clean };
    };

    const getIcon = () => {
        switch (type) {
            case 'success':
                return <FiCheckCircle className="w-6 h-6 text-green-500" />;
            case 'warning':
                return <FiAlertCircle className="w-6 h-6 text-yellow-500" />;
            case 'error':
                return <FiAlertCircle className="w-6 h-6 text-red-500" />;
            default:
                return <FiInfo className="w-6 h-6 text-blue-500" />;
        }
    };

    return createPortal(
        <AnimatePresence>
            {isOpen && (
                <div 
                    className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center modal-backdrop"
                    style={{ 
                        zIndex: 999999,
                        backdropFilter: 'blur(4px)',
                        WebkitBackdropFilter: 'blur(4px)'
                    }}
                    onClick={handleBackgroundClick}
                >
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 20 }}
                        className="bg-white rounded-xl shadow-xl max-w-md w-full mx-4 overflow-hidden"
                        style={{ zIndex: 1000000 }}
                        onClick={(e) => e.stopPropagation()} // Prevenir que el click en el modal cierre el modal
                    >
                        {/* Header */}
                        <div className="flex items-center justify-between p-6 border-b border-gray-200">
                            <div className="flex items-center gap-3">
                                {getIcon()}
                                <h3 className="text-lg font-semibold text-gray-900">
                                    {type === 'success' && 'Éxito'}
                                    {type === 'warning' && 'Advertencia'}
                                    {type === 'error' && 'Error'}
                                    {type === 'info' && 'Información'}
                                </h3>
                            </div>
                            <button
                                onClick={onClose}
                                disabled={disable}
                                className="p-1 hover:bg-gray-100 rounded-md transition-colors duration-200"
                                style={{ display: onClose ? 'block' : 'none' }}
                            >
                                <FiX className="w-5 h-5 text-gray-500" />
                            </button>
                        </div>

                        {/* Content */}
                        <div className="p-6">
                            <div 
                                className="text-gray-700 leading-relaxed"
                                dangerouslySetInnerHTML={createMarkup(message)}
                            />
                        </div>

                        {/* Actions */}
                        {(textBtn1 || textBtn2) && (
                            <div className="flex gap-3 p-6 bg-gray-50 rounded-b-xl">
                                {textBtn1 && (
                                    <button
                                        onClick={btn1}
                                        disabled={disable}
                                        className="flex-1 px-4 py-2 bg-purple-700 text-white font-semibold rounded-lg hover:bg-purple-800 focus:outline-none focus:ring-2 focus:ring-purple-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
                                    >
                                        {textBtn1}
                                    </button>
                                )}
                                {textBtn2 && (
                                    <button
                                        onClick={btn2}
                                        disabled={disable}
                                        className="flex-1 px-4 py-2 bg-gray-300 text-gray-700 font-semibold rounded-lg hover:bg-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
                                        style={colorBtn2 ? { backgroundColor: colorBtn2 } : {}}
                                    >
                                        {textBtn2}
                                    </button>
                                )}
                            </div>
                        )}
                    </motion.div>
                </div>
            )}
        </AnimatePresence>,
        document.body
    );
}

export default ModalMessage;