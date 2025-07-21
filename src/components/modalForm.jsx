import React from 'react';
import '../css/modal.css';
import imgCerrar from '../assets/images/cerrar.png'

const BaseModal = ({ id, title, listInputs, textBtn1, functionBtn1, isOpen, onClose, allowBackgroundClose = true }) => {
    if (!isOpen) return null;

    const handleBackgroundClick = (e) => {
        if (e.target === e.currentTarget && allowBackgroundClose) {
            onClose();
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault(); 
        functionBtn1();
    };

    return (
        <div className="modal" onClick={handleBackgroundClick}>
            <div className="modal__container_form">
                <div className='modal__close'>
                    <img src={imgCerrar} alt="Cerrar" onClick={onClose} />
                </div>
                <div className="modal__header">
                    <h2 className="modal__title">
                        {title} {id ? ':' + id : null}
                    </h2>
                </div>

                <form className="modal__body" onSubmit={handleSubmit}>
                    {listInputs.map((input, index) => (
                        <div key={index} className="modal__input-group">
                            {id && <label className="modal__label">{input.placeholder}</label>}
                            <input
                                type="text"
                                className="modal__input"
                                placeholder={input.placeholder}
                                value={input.value}
                                onChange={input.onChange}
                                required
                            />
                        </div>
                    ))}

                    <div className="modal__footer">
                        <button type="submit" className="modal__button">
                            {textBtn1}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default BaseModal;
