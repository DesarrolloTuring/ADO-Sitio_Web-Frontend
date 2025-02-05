import '../css/administradorCatalogos.css';
import '../css/generalModulos.css';
import Header from "../components/header";
import Sidebar from "../components/sidebar";


const AdministradorCatalogos = () => {
    return (
        <>
            <div className="app-container">
                <Header />
                <div className="main-container">
                    <Sidebar  />
                    <main className="main-content">       
                    </main>
                </div>
            </div>
        </>
    );
}

export default AdministradorCatalogos;