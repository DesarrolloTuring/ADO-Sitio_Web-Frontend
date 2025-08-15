import '../css/generalModulos.css';
import Header from "../components/header";
import Sidebar from "../components/sidebar";
import fondo2 from '/fondo2.jpg';
import { useVariables } from '../hooks/contextVariables';
import ModalMessage from '../components/modalMessage';
import { useEffect, useState } from "react";


const Home = () => {

    const { message, setMessage } = useVariables();
    const [openModalMessage, setOpenModalMessage] = useState(false);
    useEffect(() => {
        if (message) {
            setOpenModalMessage(true);
        }
    }, [message]);

    const handleCloseModalMessage = () => {
        setOpenModalMessage(false);
        setMessage(null);  
    }

    return (
        <>
            <div className="app-container">
                <Header />
                <div className="main-container" style={{ position: 'relative' }}>
                    <Sidebar  />
                    <img 
                        src={fondo2} 
                        alt="" 
                        style={{
                            opacity: 0.2,
                            objectFit: 'cover',
                            objectPosition: 'center center',
                            zIndex: 1,
                            position: 'absolute',
                            top: 0,
                            left: 0,
                            width: '100%',
                            height: '100%'
                        }}
                    />
                    <main className="main-content" style={{ position: 'relative', zIndex: 2, backgroundColor: 'transparent' }}>
                    <div className="content_base">
                        
                    </div>
                    </main>
                </div>
                <ModalMessage
                isOpen={openModalMessage}
                onClose={handleCloseModalMessage}
                message={message}
                textBtn1="Aceptar"
                btn1={handleCloseModalMessage}
            />
            </div>
        </>
    );
}

export default Home;