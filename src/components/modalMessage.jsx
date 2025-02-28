import '../css/modalMessage.css';
import imgCerrar from '../assets/images/cerrar.png';

const ModalMessage = ({message, textBtn1, textBtn2, btn1, btn2, isOpen, onClose, colorBtn2}) => {
    if (!isOpen) return null;
    
    const handleBackgroundClick = (e) => {
        if (e.target.className === 'modal') {
            onClose();
        }
    };
    
    // Función simplificada para resaltar la palabra "Continuar" en el mensaje
    const highlightContinuarInMessage = (text) => {
        if (!text) return '';
        
        const parts = text.split(/(Continuar)/g);
        return parts.map(part => 
            part === 'Continuar' ? '<strong style="font-weight: bold;">Continuar</strong>' : part
        ).join('');
    };
    
    return (
        <div className="modal" onClick={handleBackgroundClick}>
            <div className="modal__container">
                <div className='modal__close'>
                    <img src={imgCerrar} alt="Cerrar" onClick={onClose} />
                </div>
                <div className="modal__header">
                    <h2 className="modal__title" 
                        dangerouslySetInnerHTML={{ __html: highlightContinuarInMessage(message) }}>
                    </h2>
                </div>
                <div className="modalMessage__footer">
                    <button onClick={btn1} className="modal__button1">
                        {textBtn1}
                    </button>
                    {
                        textBtn2 &&
                        <button onClick={btn2} className="modal__button2" style={colorBtn2 ? {backgroundColor: colorBtn2} : {}}>
                            {textBtn2}
                        </button>
                    }
                </div>
            </div>
        </div>
    );
}

export default ModalMessage;