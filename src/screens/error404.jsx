import "../css/error404.css";
import { useNavigate } from "react-router-dom";

const NotFound = () => {
  const navigate = useNavigate();

  const goToMain = () => {
    setTimeout(() => {
      navigate("/executeStoreProcedure");
    }, 100);
  };


  return (
    <div id="notfound">
      <div className="notfound">
        <div className="notfound-404">
          <h1>
            4<span></span>4
          </h1>
        </div>
        <h2>¡Ups! Página no encontrada</h2>
        <br />
        <p>
          La URL solicitada no fue encontrada en este servidor o no tienes los permisos específicos necesarios para acceder a este recurso.
        </p>
        <br />
        <button
          onClick={goToMain}
          className="btn-inicio"
        >
          Ir a Inicio
        </button>
      </div>
    </div>
  );
};

export default NotFound;