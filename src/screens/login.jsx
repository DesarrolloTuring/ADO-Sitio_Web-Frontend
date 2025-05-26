import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { withContext } from '../routes';

const Login = () => {
     const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return null; 
  }

  if (isAuthenticated) {
    return <Navigate to={withContext('/home')} replace />;
  }
};

export default Login;
