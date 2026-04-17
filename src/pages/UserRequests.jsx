import { useQuery } from '@tanstack/react-query';
import api from '../api/axios';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar } from 'lucide-react';

export const UserRequests = () => {
  const { data, isLoading } = useQuery({
    queryKey: ['userRequestsHistory'],
    queryFn: async () => {
      const response = await api.get('/users/requests/history');
      return response.data.data;
    }
  });

  if (isLoading) return <div className="h-screen flex items-center justify-center">Loading history...</div>;

  const requests = data?.requests || [];

  return (
    <div className="pt-24 pb-20 min-h-screen bg-slate-50 dark:bg-slate-950">
      <div className="max-w-6xl mx-auto px-6">
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white mb-8">My Requests</h1>
        
        {requests.length === 0 ?
        <div className="bg-white dark:bg-slate-900 p-12 text-center rounded-2xl border dark:border-slate-800 shadow-sm">
            <h2 className="text-xl font-bold dark:text-white">No requests yet.</h2>
            <p className="text-slate-500 mt-2">When you need help on the road, your history will appear here.</p>
            <Link to="/services" className="inline-block mt-6 bg-blue-600 text-white px-6 py-2 rounded-full hover:bg-blue-700">Request Assistance</Link>
          </div> :

        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400 text-sm uppercase tracking-wider">
                    <th className="p-4 font-medium">Service</th>
                    <th className="p-4 font-medium">Date</th>
                    <th className="p-4 font-medium">Status</th>
                    <th className="p-4 font-medium">Provider</th>
                    <th className="p-4 font-medium">Cost</th>
                    <th className="p-4 font-medium"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {requests.map((req) =>
                <tr key={req._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/20 transition group">
                      <td className="p-4">
                        <p className="font-bold text-slate-900 dark:text-white capitalize">{req.problemType}</p>
                        <p className="text-xs text-slate-500 truncate max-w-[200px]">{req.description || 'No description'}</p>
                      </td>
                      <td className="p-4 text-slate-600 dark:text-slate-300">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-slate-400" />
                          {new Date(req.createdAt).toLocaleDateString()}
                        </div>
                      </td>
                      <td className="p-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
                    req.status === 'completed' ? 'bg-green-100 text-green-700' :
                    req.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                    'bg-yellow-100 text-yellow-700'}`
                    }>
                          {req.status}
                        </span>
                      </td>
                      <td className="p-4 text-slate-600 dark:text-slate-300">
                        {req.provider ? req.provider.name : <span className="italic text-slate-400">Unassigned</span>}
                      </td>
                      <td className="p-4 font-semibold text-slate-900 dark:text-white">
                        {req.finalCost ? `$${req.finalCost}` : '-'}
                      </td>
                      <td className="p-4 text-right">
                        <Link to={`/active-request/${req._id}`} className="inline-flex items-center justify-center p-2 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 dark:bg-slate-800 dark:text-blue-400 transition opacity-0 group-hover:opacity-100">
                          <ArrowRight className="w-5 h-5" />
                        </Link>
                      </td>
                    </tr>
                )}
                </tbody>
              </table>
            </div>
            
            {/* Pagination Controls could go here */}
            <div className="p-4 border-t dark:border-slate-800 text-center text-sm text-slate-500">
              Showing {requests.length} of {data.total} requests
            </div>
          </div>
        }
      </div>
    </div>);

};

export default UserRequests;