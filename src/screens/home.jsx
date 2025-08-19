import '../css/generalModulos.css';
import Header from "../components/header";
import Sidebar from "../components/sidebar";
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
                <div className="main-container">
                    <Sidebar  />
                    <main className="main-content">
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