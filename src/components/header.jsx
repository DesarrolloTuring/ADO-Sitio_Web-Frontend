import '../css/Header.css';
import LogoAdo from '../assets/images/logo-ado.png';
import { useNavigate } from 'react-router-dom';
import { useSidebar } from '../hooks/sidebarContext';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { withContext } from '../routes';
import { FaUser, FaSignOutAlt } from 'react-icons/fa'; // Cambia la importación

const Header = () => {
    const { isSidebarOpen, setIsSidebarOpen } = useSidebar();
    const [showLogout, setShowLogout] = useState(false);
    const navigate = useNavigate();
    const { logout, user } = useAuth();

    const handleNavigate = () => {
        navigate(withContext('/home'));
    }

    const wrapSidebar = () => {
        setIsSidebarOpen(!isSidebarOpen);
    };

    const handleLogout = () => {
        logout();
        setShowLogout(false);
    };

    // si se encuentra en la ruta /unauthorized, regresar true
    const isUnauthorized = window.location.pathname === '/sitioWeb/unauthorized';

    return (
        <header className={`header ${isUnauthorized ? 'unauthenticated-header' : ''}`}>
            {!isUnauthorized && (
                <>
                    <div className="header__left">
                        <div className="header__home">
                            <div onClick={handleNavigate}>
                                <svg
                                    className="header__icon"
                                    width="30"
                                    height="30"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                >
                                    <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                                    <polyline points="9 22 9 12 15 12 15 22" />
                                </svg>
                            </div>
                            <div onClick={wrapSidebar}>
                                <svg
                                    className={`header__icon ${!isSidebarOpen ? 'rotated' : ''}`}
                                    width="30"
                                    height="30"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                >
                                    <polyline points="15 18 9 12 15 6" />
                                </svg>
                            </div>
                        </div>
                    </div>
                    <h1 className='header__title'>Sitio Web Administrador de Tableau</h1>
                </>
            )}
            <div className={`header__logo-wrapper `}>

                <div
                    className="header__logo-container"
                    onClick={() => setShowLogout(!showLogout)}
                >
                    <img
                        className="header__logo"
                        src={LogoAdo}
                        alt="Logo ADO"
                    />
                </div>
                <div className={`header__logout-menu ${showLogout ? 'show' : ''} flex gap-2 text-sm`}>
                    <div className="flex items-center gap-2">
                        <FaUser className="text-black" size={14} />
                        <span className="text-black whitespace-nowrap">{user?.email}</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <FaSignOutAlt className="text-black" size={16} />
                        <button onClick={handleLogout}>Cerrar sesión</button>
                    </div>
                </div>

            </div>
        </header>
    );
};

export default Header;