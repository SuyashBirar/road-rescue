import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';





const ProtectedRoute = ({ allowedRoles }) => {
  const { user, isLoading } = useAuth();
  const token = localStorage.getItem('accessToken');

  // While checking local storage or querying me
  if (isLoading) {
    return <div className="h-screen flex items-center justify-center">Loading...</div>;
  }

  // If no user/token, they aren't logged in
  if (!user || !token) {
    return <Navigate to="/login" replace />;
  }

  // If allowedRoles is defined and user isn't in it, redirect to their home
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    if (user.role === 'admin') return <Navigate to="/admin" replace />;
    if (user.role === 'provider') return <Navigate to="/provider" replace />;
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;