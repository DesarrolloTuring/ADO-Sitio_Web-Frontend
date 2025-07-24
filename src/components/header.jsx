import '../css/Header.css';
import LogoAdo from '../assets/images/logo-ado.png';
import { useNavigate } from 'react-router-dom';
import { useSidebar } from '../hooks/sidebarContext';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { FaUser, FaSignOutAlt } from 'react-icons/fa';
import { FiMenu } from "react-icons/fi";

const Header = () => {
    const { isSidebarOpen, setIsSidebarOpen } = useSidebar();
    const [showLogout, setShowLogout] = useState(false);
    const navigate = useNavigate();
    const { logout, user } = useAuth();

    const handleNavigate = () => {
        navigate('/home');
    }

    const wrapSidebar = () => {
        setIsSidebarOpen(!isSidebarOpen);
    };

    const handleLogout = () => {
        logout();
        setShowLogout(false);
    };

    return (
        <header className={`header ${!isSidebarOpen ? 'sidebar-collapsed' : ''}`}>
            <div className="header__left">
                <div className="header__home">
                    <div
                        className="sidebar-toggle"
                        style={{ display: "flex", alignItems: "center", cursor: "pointer"}}
                        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                    >
                        <FiMenu size={24} />
                    </div>
                </div>
                <div className="header__title-container">
                    <h1 className='header__title'>Administrador de Procesos Financieros</h1>
                </div>
            </div>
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
                        <span className="text-black whitespace-nowrap ml-1">{user?.email}</span>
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