import { obtenerVariables } from "../api/adminVariables";
import { useEffect, useState, useContext, createContext } from "react";
import { useAuth } from '../context/AuthContext';

const VariablesContext = createContext();

export const VariablesProvider = ({ children }) => {
  const [listVariables, setListVariables] = useState([]);
  const [message, setMessage] = useState(null);
  const { isAuthenticated, isLoading, user } = useAuth();

  useEffect(() => {
    const permisosValidos = ['Agregar_Variables', 'Editar_Variables', 'Eliminar_Variables']
    if (isAuthenticated && !isLoading && user && user.permisos && user.permisos.length > 0 && user.permisos.some(permiso => permisosValidos.includes(permiso))) {
      const fetchVariables = async () => {
        try {
          const response = await obtenerVariables();

          if (response.error) {
            setMessage(response.error);
            return;
          }

          if (response && response.variables) {
            const formattedVariables = response.variables.map(item => ({
              Variable: item.Variable,
              label: item.Variable,
              value: item.Valor || ''
            }));
            console.log('Formatted Variables:', formattedVariables);
            setListVariables(formattedVariables);
          }
        } catch (error) {
          console.error('Error al obtener las variables:', error);

        }
      };
      fetchVariables();
    }
  }, [isAuthenticated, isLoading]);

  return (
    <VariablesContext.Provider value={{ listVariables, setListVariables, message, setMessage }}>
      {children}
    </VariablesContext.Provider>
  );
};

export const useVariables = () => useContext(VariablesContext);
