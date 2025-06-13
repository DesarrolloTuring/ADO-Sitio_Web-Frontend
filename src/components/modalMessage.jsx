import '../css/modalMessage.css';
import imgCerrar from '../assets/images/cerrar.png';
import DOMPurify from 'dompurify'; // Importar DOMPurify

const ModalMessage = ({ message, textBtn1, textBtn2, btn1, btn2, isOpen, onClose, colorBtn2, disable }) => {
    if (!isOpen) return null;

    const handleBackgroundClick = (e) => {
        if (e.target.className === 'modal' && disable === false) {
            onClose();
        }
    };

    // Sanitizar el mensaje permitiendo solo <br> y <strong>
    const createMarkup = (htmlString) => {
        if (typeof htmlString !== 'string') return { __html: '' };
        // Configurar DOMPurify para permitir solo las etiquetas <br> y <strong>
        const clean = DOMPurify.sanitize(htmlString, {
            ALLOWED_TAGS: ['br', 'strong'], // Permite <br> y <strong>
            ALLOWED_ATTR: []               // No permite ningún atributo en ninguna etiqueta
        });
        return { __html: clean };
    };

    return (
        <div className="modal" onClick={handleBackgroundClick}>
            <div className="modal__container">
                <div className='modal__close'>
                    <img src={imgCerrar} alt="Cerrar" onClick={onClose} />
                </div>
                <div className="modal__header">
                    <h2 className="modal__title"
                        dangerouslySetInnerHTML={createMarkup(message)}>
                    </h2>
                </div>
                <div className="modalMessage__footer">
                    <button onClick={btn1} className="modal__button1" disabled={disable}>
                        {textBtn1}
                    </button>
                    {
                        textBtn2 &&
                        <button onClick={btn2} disabled={disable} className="modal__button2" style={colorBtn2 ? { backgroundColor: colorBtn2 } : {}}>
                            {textBtn2}
                        </button>
                    }
                </div>
            </div>
        </div>
    );
}

export default ModalMessage;