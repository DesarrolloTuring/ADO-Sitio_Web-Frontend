import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from "framer-motion";
import logo from "../assets/images/mobility_ado.png";
import Header from '../components/header';
import * as DOMPurify from 'dompurify';

const Unauthorized = () => {
  const navigate = useNavigate();

  useEffect(() => {
    window.history.pushState(null, '', DOMPurify.sanitize(window.location.href));
    window.onpopstate = () => {
      window.history.pushState(null, '', DOMPurify.sanitize(window.location.href));
    };
    return () => {
      window.onpopstate = null;
    };
  }, [navigate]); 

  const titleStyles = {
    fontSize: "1.875rem",
    fontWeight: "bold",
    textAlign: "center",
  };

  const subtitleStyles = {
    fontSize: "1rem", 
    color: "#4A5568",
    marginTop: "5px",
    textAlign: "center",
  };

  const containerStyles = {
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    maxWidth: "500px", 
    padding: "1rem", 
  };

  return (

   <div className="app-container">
    <Header />
     <div
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        height: "100vh",
        backgroundColor: "#ffffff",
      }}
    >
      
      <motion.img
        src={logo}
        alt="Logo"
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1 }}
        style={{ marginBottom: "20px" }} 
      />
      
      <div style={containerStyles}>
        <h1 style={titleStyles}>
          Acceso denegado
        </h1>
        <p style={subtitleStyles}>
          No tienes permisos para acceder a las funcionalidades del aplicativo.
        </p>
      </div>
    </div>
   </div>
  );
};

export default Unauthorized;