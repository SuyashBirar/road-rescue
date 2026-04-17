import { createBrowserRouter, RouterProvider, Navigate, Outlet } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import ProtectedRoute from './components/ProtectedRoute';
import { Navbar } from './components/Navbar';

import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import ProviderRegister from './pages/ProviderRegister';
import Services from './pages/Services';
import ServiceRequest from './pages/ServiceRequest';
import ActiveRequest from './pages/ActiveRequest';
import UserRequests from './pages/UserRequests';
import ProviderDashboard from './pages/ProviderDashboard';
import AdminDashboard from './pages/AdminDashboard';
import Profile from './pages/Profile';
import Help from './pages/Help';

const AppLayout = () => {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
    </div>);

};

const router = createBrowserRouter([
{
  path: '/',
  element: <AppLayout />,
  children: [
  { index: true, element: <Home /> },
  { path: 'login', element: <Login /> },
  { path: 'register', element: <Register /> },
  { path: 'provider-register', element: <ProviderRegister /> },
  { path: 'services', element: <Services /> },
  { path: 'help', element: <Help /> },

  // Protected Routes - User
  {
    element: <ProtectedRoute allowedRoles={['user']} />,
    children: [
    { path: 'request/:id?', element: <ServiceRequest /> },
    { path: 'active-request/:id', element: <ActiveRequest /> },
    { path: 'my-requests', element: <UserRequests /> }]

  },

  // Protected Routes - Provider
  {
    element: <ProtectedRoute allowedRoles={['provider']} />,
    children: [
    { path: 'provider', element: <ProviderDashboard /> }]

  },

  // Protected Routes - Admin
  {
    element: <ProtectedRoute allowedRoles={['admin']} />,
    children: [
    { path: 'admin', element: <AdminDashboard /> }]

  },

  // Protected Routes - Mixed
  {
    element: <ProtectedRoute allowedRoles={['user', 'provider', 'admin']} />,
    children: [
    { path: 'profile', element: <Profile /> }]

  },

  { path: '*', element: <Navigate to="/" replace /> }]

}]
);

const queryClient = new QueryClient();

const App = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <SocketProvider>
          <RouterProvider router={router} />
        </SocketProvider>
      </AuthProvider>
    </QueryClientProvider>);

};

export default App;