import { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import api from '../api/axios';
import { useSocketContext } from '../context/SocketContext';
import { 
  CheckCircle, 
  Clock, 
  MapPin, 
  DollarSign, 
  Star, 
  AlertCircle,
  TrendingUp,
  Package
} from 'lucide-react';

export const ProviderDashboard = () => {
  const { socket, isConnected } = useSocketContext();
  const queryClient = useQueryClient();
  const [incomingRequest, setIncomingRequest] = useState(null);

  // ======================
  // REQUESTS
  // ======================
  const { data: requests = [], isLoading } = useQuery({
    queryKey: ['providerRequests'],
    queryFn: async () => {
      const { data } = await api.get('/requests');
      return data.data;
    },
    staleTime: 0
  });

  // ======================
  // STATS
  // ======================
  const { data: stats } = useQuery({
    queryKey: ['providerStats'],
    queryFn: async () => {
      const { data } = await api.get('/providers/dashboard-stats');
      return data.data;
    }
  });

  // ======================
  // FILTERS
  // ======================
  const activeJobs = requests.filter(
    (r) => r.status === 'accepted' || r.status === 'inProgress'
  );

  const pendingRequests = requests.filter(
    (r) => r.status === 'pending' && !r.provider
  );

  // ======================
  // LIVE LOCATION TRACKING
  // ======================
  useEffect(() => {
    if (!socket || !isConnected || activeJobs.length === 0) return;

    const sendLocation = () => {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const { latitude: lat, longitude: lng } = pos.coords;
          socket.emit('provider:updateLocation', { lat, lng });
          
          // Also update backend DB occasionally (optional, but good for persistence)
          api.put('/providers/location', { lat, lng }).catch(() => {});
        },
        (err) => console.error('Location tracking error:', err),
        { enableHighAccuracy: true }
      );
    };

    // Send immediately then every 15s
    sendLocation();
    const interval = setInterval(sendLocation, 15000);

    return () => clearInterval(interval);
  }, [socket, isConnected, activeJobs.length]);

  // ======================
  // SOCKET EVENTS
  // ======================
  useEffect(() => {
    if (!socket || !isConnected) return;

    socket.on('request:new', (req) => {
      setIncomingRequest(req);
      queryClient.invalidateQueries(['providerRequests']);
    });

    socket.on('request:accepted', (acceptedRequest) => {
      setIncomingRequest((prev) =>
        prev?._id === acceptedRequest._id ? null : prev
      );
      queryClient.invalidateQueries(['providerRequests']);
    });

    return () => {
      socket.off('request:new');
      socket.off('request:accepted');
    };
  }, [socket, isConnected, queryClient]);

  // ======================
  // ACTIONS
  // ======================
  const handleAccept = async (reqId) => {
    try {
      await api.put(`/requests/${reqId}/accept`);
      setIncomingRequest(null);
      queryClient.invalidateQueries(['providerRequests']);
      queryClient.invalidateQueries(['providerStats']);
    } catch (err) {
      alert(err?.response?.data?.message || 'Request already taken');
    }
  };

  const handleDecline = async (reqId) => {
    try {
      await api.put(`/requests/${reqId}/decline`);
      setIncomingRequest(null);
      queryClient.invalidateQueries(['providerRequests']);
    } catch {
      setIncomingRequest(null);
    }
  };

  const handleComplete = async (reqId) => {
    try {
      const finalCost = prompt("Enter final cost of service:", "1000");
      if (finalCost === null) return;

      await api.put(`/requests/${reqId}/complete`, { finalCost: Number(finalCost) });
      queryClient.invalidateQueries(['providerRequests']);
      queryClient.invalidateQueries(['providerStats']);
    } catch (err) {
      alert(err?.response?.data?.message || 'Failed to complete request');
    }
  };

  const handleStartJob = async (reqId) => {
    try {
      await api.put(`/requests/${reqId}/status`, { status: 'inProgress' });
      queryClient.invalidateQueries(['providerRequests']);
    } catch (err) {
      alert(err?.response?.data?.message || 'Failed to start job');
    }
  };

  // ======================
  // UI COMPONENTS
  // ======================
  const StatCard = ({ icon: Icon, label, value, color }) => (
    <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800">
      <div className="flex items-center gap-4">
        <div className={`p-3 rounded-xl ${color} bg-opacity-10 text-opacity-100`}>
          <Icon className="w-6 h-6" />
        </div>
        <div>
          <p className="text-sm text-slate-500 font-medium">{label}</p>
          <p className="text-2xl font-bold dark:text-white">{value}</p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="pt-24 pb-12 px-6 min-h-screen bg-slate-50 dark:bg-slate-950">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold dark:text-white">Provider Dashboard</h1>
          <div className="flex items-center gap-2 px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-bold uppercase">
            <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
            Online
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          <StatCard 
            icon={Package} 
            label="Total Jobs" 
            value={stats?.totalJobs || 0} 
            color="text-blue-600 bg-blue-100" 
          />
          <StatCard 
            icon={TrendingUp} 
            label="Active Jobs" 
            value={stats?.pendingRequests || 0} 
            color="text-indigo-600 bg-indigo-100" 
          />
          <StatCard 
            icon={DollarSign} 
            label="Total Earnings" 
            value={`₹${stats?.earnings || 0}`} 
            color="text-green-600 bg-green-100" 
          />
          <StatCard 
            icon={Star} 
            label="Rating" 
            value={stats?.avgRating || 'N/A'} 
            color="text-yellow-600 bg-yellow-100" 
          />
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          
          {/* Main Column - Jobs */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* Active Jobs Section */}
            <section>
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2 dark:text-white">
                <Clock className="w-5 h-5 text-indigo-500" />
                Active Jobs ({activeJobs.length})
              </h2>
              {activeJobs.length === 0 ? (
                <div className="bg-white dark:bg-slate-900 border border-dashed border-slate-300 dark:border-slate-700 rounded-2xl p-8 text-center">
                  <p className="text-slate-500">No active jobs. Accept a request to get started!</p>
                </div>
              ) : (
                <div className="grid gap-4">
                  {activeJobs.map((req) => (
                    <div key={req._id} className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="px-2 py-0.5 bg-indigo-100 text-indigo-700 rounded text-xs font-bold uppercase tracking-wider">{req.problemType}</span>
                          <span className="text-xs text-slate-400">ID: ...{req._id.slice(-6)}</span>
                        </div>
                        <h3 className="font-bold text-lg dark:text-white">{req.user?.name || 'Customer'}</h3>
                        <p className="text-slate-500 text-sm flex items-center gap-1">
                          <MapPin className="w-4 h-4" /> {req.location?.address}
                        </p>
                      </div>
                      <div className="flex gap-2 w-full md:w-auto">
                        {req.status === 'accepted' && (
                          <button 
                            onClick={() => handleStartJob(req._id)}
                            className="flex-1 md:flex-none bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-xl font-bold transition flex items-center justify-center gap-2"
                          >
                            <MapPin className="w-5 h-5" /> Arrived / Start
                          </button>
                        )}
                        <button 
                          onClick={() => handleComplete(req._id)}
                          className="flex-1 md:flex-none bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-xl font-bold transition shadow-lg shadow-green-200 dark:shadow-none flex items-center justify-center gap-2"
                        >
                          <CheckCircle className="w-5 h-5" /> Complete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Nearby Jobs Section */}
            <section>
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2 dark:text-white">
                <AlertCircle className="w-5 h-5 text-amber-500" />
                Available Nearby ({pendingRequests.length})
              </h2>
              {pendingRequests.length === 0 ? (
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center text-slate-500">
                  Waiting for new requests in your area...
                </div>
              ) : (
                <div className="grid gap-4">
                  {pendingRequests.map((req) => (
                    <div key={req._id} className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <p className="text-xs font-bold text-blue-600 uppercase mb-1">{req.problemType}</p>
                          <p className="text-slate-500 text-sm">{req.location?.address}</p>
                        </div>
                        <p className="text-sm font-medium text-slate-400">{new Date(req.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                      </div>
                      <div className="flex gap-3">
                        <button 
                          onClick={() => handleAccept(req._id)}
                          className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg font-bold transition"
                        >
                          Accept
                        </button>
                        <button 
                          onClick={() => handleDecline(req._id)}
                          className="px-4 bg-slate-100 hover:bg-slate-200 text-slate-600 py-2 rounded-lg font-bold transition"
                        >
                          Decline
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* Side Column - New Request Alert */}
          <div className="space-y-6">
            {incomingRequest && (
              <div className="bg-blue-600 text-white p-6 rounded-2xl shadow-xl animate-bounce-short">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-blue-500 rounded-lg">
                    <AlertCircle className="w-6 h-6" />
                  </div>
                  <h3 className="font-bold text-lg">New Incoming Request!</h3>
                </div>
                <p className="mb-2 font-medium capitalize">{incomingRequest.problemType} Emergency</p>
                <p className="text-blue-100 text-sm mb-6 flex items-center gap-1">
                  <MapPin className="w-4 h-4" /> {incomingRequest.location?.address}
                </p>
                <div className="flex gap-3">
                  <button 
                    onClick={() => handleAccept(incomingRequest._id)}
                    className="flex-1 bg-white text-blue-600 py-3 rounded-xl font-bold hover:bg-blue-50 transition shadow-lg"
                  >
                    Accept Now
                  </button>
                  <button 
                    onClick={() => handleDecline(incomingRequest._id)}
                    className="px-4 bg-blue-500 text-white py-3 rounded-xl font-bold hover:bg-blue-400 transition"
                  >
                    Dismiss
                  </button>
                </div>
              </div>
            )}

            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800">
               <h3 className="font-bold mb-4 dark:text-white">Recent Activity</h3>
               <div className="space-y-4">
                  <p className="text-sm text-slate-500 italic">No recent notifications.</p>
               </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default ProviderDashboard;