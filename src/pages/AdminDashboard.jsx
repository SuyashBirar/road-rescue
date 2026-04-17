import { useQuery } from '@tanstack/react-query';
import api from '../api/axios';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Users, Truck, Activity, DollarSign, Ban, ShieldCheck } from 'lucide-react';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#a855f7'];

export const AdminDashboard = () => {
  const { data: stats, isLoading } = useQuery({
    queryKey: ['adminStats'],
    queryFn: async () => {
      const { data } = await api.get('/admin/stats');
      return data.data;
    }
  });

  const { data: usersData, refetch: refetchUsers } = useQuery({
    queryKey: ['adminUsers'],
    queryFn: async () => {
      const { data } = await api.get('/admin/users?limit=10');
      return data.data.users;
    }
  });

  const handleBan = async (id) => {
    if (window.confirm("Change ban status for this user?")) {
      await api.put(`/admin/users/${id}/ban`);
      refetchUsers();
    }
  };

  const verifyProvider = async (id) => {
    if (window.confirm("Verify this provider?")) {
      await api.put(`/admin/users/${id}/verify-provider`);
      refetchUsers();
    }
  };

  if (isLoading) return <div className="h-screen flex items-center justify-center">Loading admin panel...</div>;

  // Transform requestsByStatus for charts
  const statusData = stats ? Object.keys(stats.requestsByStatus || {}).map((key) => ({
    name: key,
    value: stats.requestsByStatus[key]
  })) : [];

  return (
    <div className="pt-24 pb-20 min-h-screen bg-slate-50 dark:bg-slate-950">
      <div className="max-w-7xl mx-auto px-6">
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white mb-8">Admin Dashboard</h1>

        {/* Global Key Metrics */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
          {[
          { label: 'Total Users', value: stats?.totalUsers, icon: Users, color: 'text-blue-500', bg: 'bg-blue-100 dark:bg-blue-900/30' },
          { label: 'Total Providers', value: stats?.totalProviders, icon: Truck, color: 'text-purple-500', bg: 'bg-purple-100 dark:bg-purple-900/30' },
          { label: 'Total Requests', value: stats?.totalRequests, icon: Activity, color: 'text-orange-500', bg: 'bg-orange-100 dark:bg-orange-900/30' },
          { label: 'Platform Revenue', value: `$${stats?.revenue}`, icon: DollarSign, color: 'text-green-500', bg: 'bg-green-100 dark:bg-green-900/30' }].
          map((stat, i) =>
          <div key={i} className="bg-white dark:bg-slate-900 p-6 rounded-2xl border dark:border-slate-800 shadow-sm flex items-center gap-4">
              <div className={`w-14 h-14 ${stat.bg} ${stat.color} rounded-xl flex items-center justify-center shrink-0`}>
                <stat.icon className="w-7 h-7" />
              </div>
              <div>
                <p className="text-2xl font-black dark:text-white leading-none mb-1">{stat.value}</p>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{stat.label}</p>
              </div>
            </div>
          )}
        </div>

        {/* Charts */}
        <div className="grid lg:grid-cols-2 gap-6 mb-8">
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border dark:border-slate-800 shadow-sm h-96 flex flex-col">
            <h2 className="font-bold text-lg mb-6 dark:text-white">Requests by Status</h2>
            <div className="flex-1">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    fill="#8884d8"
                    paddingAngle={5}
                    dataKey="value">
                    
                    {statusData.map((entry, index) =>
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    )}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border dark:border-slate-800 shadow-sm h-96 flex flex-col">
             <h2 className="font-bold text-lg mb-6 dark:text-white">System Activity (Example Bar Chart)</h2>
             <div className="flex-1">
               <ResponsiveContainer width="100%" height="100%">
                 <BarChart data={statusData}>
                   <CartesianGrid strokeDasharray="3 3" />
                   <XAxis dataKey="name" />
                   <YAxis />
                   <Tooltip />
                   <Bar dataKey="value" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                 </BarChart>
               </ResponsiveContainer>
             </div>
          </div>
        </div>

        {/* Users Management */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden">
          <div className="p-6 border-b dark:border-slate-800">
            <h2 className="font-bold text-lg dark:text-white">User Management</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400 text-sm uppercase tracking-wider">
                  <th className="p-4 font-medium">Name</th>
                  <th className="p-4 font-medium">Email</th>
                  <th className="p-4 font-medium">Role</th>
                  <th className="p-4 font-medium">Status</th>
                  <th className="p-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {usersData?.map((user) =>
                <tr key={user._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/20">
                    <td className="p-4 font-bold text-slate-900 dark:text-white">{user.name}</td>
                    <td className="p-4 text-slate-600 dark:text-slate-400">{user.email}</td>
                    <td className="p-4"><span className="px-2 py-1 bg-slate-100 dark:bg-slate-800 rounded uppercase text-xs font-semibold text-slate-600 dark:text-slate-300">{user.role}</span></td>
                    <td className="p-4">
                      {user.isBanned ?
                    <span className="text-red-500 font-medium text-sm">Banned</span> :
                    <span className="text-green-500 font-medium text-sm">Active</span>
                    }
                    </td>
                    <td className="p-4 text-right flex justify-end gap-2">
                      {user.role === 'provider' && !user.isVerified &&
                    <button onClick={() => verifyProvider(user._id)} className="p-2 bg-green-50 text-green-600 hover:bg-green-100 rounded" title="Verify Provider">
                          <ShieldCheck className="w-4 h-4" />
                        </button>
                    }
                      <button onClick={() => handleBan(user._id)} className={`p-2 rounded ${user.isBanned ? 'bg-slate-100 text-slate-600' : 'bg-red-50 text-red-600 hover:bg-red-100'}`} title={user.isBanned ? 'Unban' : 'Ban'}>
                        <Ban className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>);

};

export default AdminDashboard;