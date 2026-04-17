import { createContext, useContext } from 'react';
import api from '../api/axios';
import { useQuery, useQueryClient } from '@tanstack/react-query';

















const AuthContext = createContext({});

// Helper for fetching me
const fetchMe = async () => {
  const { data } = await api.get('/auth/me');
  return data.data;
};

export const AuthProvider = ({ children }) => {
  const queryClient = useQueryClient();
  const token = localStorage.getItem('accessToken');

  const { data: user, isLoading, refetch } = useQuery({
    queryKey: ['authUser'],
    queryFn: fetchMe,
    enabled: !!token,
    retry: false
  });

  const login = (data) => {
    localStorage.setItem('accessToken', data.accessToken);
    refetch();
  };

  const logout = async () => {
    await api.post('/auth/logout');
    localStorage.removeItem('accessToken');
    queryClient.setQueryData(['authUser'], null);
  };

  return (
    <AuthContext.Provider value={{ user: user || null, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>);

};

export const useAuth = () => useContext(AuthContext);