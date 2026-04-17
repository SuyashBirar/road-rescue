import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Car, Bell, UserCircle, LogOut } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from './ui/dropdown-menu';

export const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="border-b bg-white dark:bg-slate-950 px-6 py-4 fixed w-full top-0 z-50">
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        <Link to="/" className="flex items-center gap-2 group">
          <Car className="w-8 h-8 text-blue-600 group-hover:animate-pulse" />
          <span className="font-bold text-xl tracking-tight">RoadRescue</span>
        </Link>

        {user ?
        <div className="flex gap-6 items-center">
            <div className="hidden md:flex gap-6 text-sm font-medium">
              <Link to="/services" className="hover:text-blue-600 transition">Services</Link>
              {user.role === 'provider' && <Link to="/provider" className="hover:text-blue-600 transition">Dashboard</Link>}
              {user.role === 'admin' && <Link to="/admin" className="hover:text-blue-600 transition">Admin</Link>}
              {user.role === 'user' && <Link to="/my-requests" className="hover:text-blue-600 transition">My Requests</Link>}
            </div>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="relative focus:outline-none">
                  <Bell className="w-6 h-6 text-gray-700 dark:text-gray-300" />
                  <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full"></span>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-64 p-2">
                <div className="text-sm px-2 py-1 font-semibold border-b mb-2">Notifications</div>
                {/* Dynamically mapped notifications will go here */}
                <DropdownMenuItem>Welcome to RoadRescue!</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <div className="flex items-center gap-2 cursor-pointer border rounded-full pl-2 pr-4 py-1 hover:bg-gray-50 dark:hover:bg-slate-800 transition">
                  {user.avatar?.url ?
                <img src={user.avatar.url} className="w-8 h-8 rounded-full" alt="avatar" /> :

                <UserCircle className="w-8 h-8 text-gray-400" />
                }
                  <span className="text-sm font-medium">{user.name.split(' ')[0]}</span>
                </div>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuItem onClick={() => navigate('/profile')}>Profile Settings</DropdownMenuItem>
                <DropdownMenuItem onClick={handleLogout} className="text-red-600"><LogOut className="w-4 h-4 mr-2" /> Log out</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div> :

        <div className="flex gap-4 items-center">
            <Link to="/login" className="text-sm font-medium hover:text-blue-600">Log in</Link>
            <Link to="/register" className="text-sm bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition">Sign up</Link>
          </div>
        }
      </div>
    </nav>);

};