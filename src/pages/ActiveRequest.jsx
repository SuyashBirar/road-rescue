import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import api from '../api/axios';
import { useSocketContext } from '../context/SocketContext';
import { MapPin, Phone, MessageSquare, CheckCircle, Clock } from 'lucide-react';
import { RatingStars } from '../components/RatingStars';

export const ActiveRequest = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { socket, isConnected } = useSocketContext();

  const [requestObj, setRequestObj] = useState(null);
  const [providerLocation, setProviderLocation] = useState(null);

  const fetchRequest = async () => {
    const { data } = await api.get(`/requests/${id}`);
    return data.data;
  };

  const { data: initialData, isLoading, refetch } = useQuery({
    queryKey: ['activeRequest', id],
    queryFn: fetchRequest,
    refetchInterval: requestObj?.status === 'completed' ? false : 30000 // Poll every 30s as backup
  });

  useEffect(() => {
    if (initialData) {
      setRequestObj(initialData);
    }
  }, [initialData]);

  useEffect(() => {
    if (socket && isConnected) {
      socket.emit('user:joinRequestRoom', { requestId: id });

      socket.on('request:statusUpdate', (updatedReq) => {
        setRequestObj(updatedReq);
        if (updatedReq.status === 'completed') {

          // Open review modal logic or show complete screen
        }});

      // Provider location tracking socket listen
      if (requestObj?.provider?._id) {
        socket.on(`provider:location:${requestObj.provider._id}`, (loc) => {
          setProviderLocation(loc);
        });
      }
    }

    return () => {
      if (socket) {
        socket.off('request:statusUpdate');
        if (requestObj?.provider?._id) {
          socket.off(`provider:location:${requestObj.provider._id}`);
        }
      }
    };
  }, [socket, isConnected, id, requestObj?.provider?._id]);

  const handleCancel = async () => {
    if (window.confirm("Are you sure you want to cancel this request?")) {
      await api.put(`/requests/${id}/cancel`);
      navigate('/my-requests');
    }
  };

  if (isLoading) return <div className="h-screen flex items-center justify-center">Loading tracker...</div>;
  if (!requestObj) return <div className="h-screen flex items-center justify-center">Request not found.</div>;

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending':return 'bg-yellow-500';
      case 'accepted':return 'bg-blue-500';
      case 'inProgress':return 'bg-indigo-500';
      case 'completed':return 'bg-green-500';
      case 'cancelled':return 'bg-red-500';
      default:return 'bg-slate-500';
    }
  };

  return (
    <div className="pt-24 pb-20 min-h-screen bg-slate-50 dark:bg-slate-950">
      <div className="max-w-4xl mx-auto px-6 grid md:grid-cols-2 gap-6">
        
        {/* Tracker Panel */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h2 className="text-xl font-bold dark:text-white capitalize">{requestObj.problemType} Emergency</h2>
              <p className="text-slate-500 text-sm">{new Date(requestObj.createdAt).toLocaleString()}</p>
            </div>
            <span className={`px-3 py-1 rounded-full text-white text-xs font-bold uppercase tracking-wide ${getStatusColor(requestObj.status)}`}>
              {requestObj.status}
            </span>
          </div>

          <div className="space-y-6">
            <div className="flex items-center gap-4">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${requestObj.status !== 'pending' ? 'bg-green-100 text-green-600' : 'bg-slate-100 text-slate-400'}`}>
                <CheckCircle className="w-5 h-5" />
              </div>
              <p className={`font-medium ${requestObj.status !== 'pending' ? 'text-slate-900 dark:text-white' : 'text-slate-500'}`}>Provider Assigned</p>
            </div>
            <div className="flex items-center gap-4">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${requestObj.status === 'inProgress' ? 'bg-indigo-100 text-indigo-600' : 'bg-slate-100 text-slate-400'}`}>
                <MapPin className="w-5 h-5" />
              </div>
              <p className={`font-medium ${requestObj.status === 'inProgress' ? 'text-slate-900 dark:text-white' : 'text-slate-500'}`}>Provider En Route</p>
            </div>
            <div className="flex items-center gap-4">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${requestObj.status === 'completed' ? 'bg-green-100 text-green-600' : 'bg-slate-100 text-slate-400'}`}>
                <CheckCircle className="w-5 h-5" />
              </div>
              <p className={`font-medium ${requestObj.status === 'completed' ? 'text-slate-900 dark:text-white' : 'text-slate-500'}`}>Service Completed</p>
            </div>
          </div>

          {requestObj.status === 'pending' &&
          <button onClick={handleCancel} className="mt-8 text-red-600 font-medium hover:underline w-full text-center">
              Cancel Request
            </button>
          }

          {requestObj.status === 'completed' &&
          <div className="mt-8 p-4 bg-blue-50 dark:bg-blue-900/30 rounded-lg text-center">
              <p className="font-semibold text-blue-900 dark:text-blue-100 mb-2">Rate your experience</p>
              <button className="bg-blue-600 text-white px-6 py-2 rounded-full font-medium hover:bg-blue-700">Submit Review</button>
            </div>
          }
        </div>

        {/* Info Panel */}
        <div className="space-y-6">
          
          {requestObj.provider ?
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800">
              <h3 className="font-bold text-slate-500 uppercase text-xs tracking-wider mb-4">Assigned Provider</h3>
              <div className="flex items-center gap-4">
                <img src={requestObj.provider?.avatar?.url || '/default-user.jpg'} alt="provider" className="w-16 h-16 rounded-full border bg-slate-100" />
                <div>
                  <h4 className="text-xl font-bold dark:text-white">{requestObj.provider.name}</h4>
                  <RatingStars rating={requestObj.provider.providerProfile?.rating || 0} count={requestObj.provider.providerProfile?.totalReviews} />
                </div>
              </div>
              
              <div className="flex gap-3 mt-6">
                <a href={`tel:${requestObj.provider.phone}`} className="flex-1 bg-green-600 text-white flex items-center justify-center gap-2 py-3 rounded-xl font-medium hover:bg-green-700 transition">
                  <Phone className="w-5 h-5" /> Call
                </a>
                <button className="flex-[0.5] bg-slate-100 dark:bg-slate-800 dark:text-white flex items-center justify-center py-3 rounded-xl hover:bg-slate-200 transition">
                  <MessageSquare className="w-5 h-5" />
                </button>
              </div>
            </div> :

          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 flex flex-col items-center justify-center text-center h-48">
              <Clock className="w-10 h-10 text-slate-300 mb-3 animate-spin duration-3000" />
              <p className="font-medium text-slate-600 dark:text-slate-300">Searching for nearby providers...</p>
            </div>
          }

          {/* Mini Map Preview */}
          <div className="bg-slate-100 dark:bg-slate-800 rounded-2xl h-64 border flex items-center justify-center relative overflow-hidden">
             {/* If we had Leaflet, we map both request location and provider location */}
             <div className="opacity-50 text-center px-6">
                Map View: 
                <br /> Destination: {requestObj.location?.address || 'Unknown'}
                <br /> {providerLocation ? `Provider at: ${providerLocation.lat}, ${providerLocation.lng}` : 'Waiting for provider location ping...'}
             </div>
          </div>
        </div>

      </div>
    </div>);

};

export default ActiveRequest;