import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Login = () => {
     const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return null; 
  }

  if (isAuthenticated) {
    return <Navigate to={'/executeStoreProcedure'} replace />;
  }
};

export default Login;
