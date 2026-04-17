import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { MapPicker } from '../components/MapPicker';
import { FileUpload } from '../components/FileUpload';
import api from '../api/axios';
import { AlertTriangle } from 'lucide-react';

export const ServiceRequest = () => {
  const [searchParams] = useSearchParams();
  const initialType = searchParams.get('type') || 'other';

  const navigate = useNavigate();
  const { register, handleSubmit, setValue, watch, formState: { isSubmitting, errors } } = useForm({
    defaultValues: {
      problemType: initialType,
      description: ''
    }
  });

  const [location, setLocation] = useState(null);
  const [images, setImages] = useState([]);
  const [error, setError] = useState('');

  const problemType = watch('problemType');

  const onSubmit = async (data) => {
    if (!location) {
      setError('Please provide your location.');
      return;
    }

    try {
      const formData = new FormData();
      formData.append('problemType', data.problemType);
      formData.append('description', data.description);
      // Backend expects stringified location object or separate fields. We defined:
      // location: { lat, lng, address } but typically formData requires strings
      formData.append('location[lat]', location.lat.toString());
      formData.append('location[lng]', location.lng.toString());
      formData.append('location[address]', location.address);

      images.forEach((file) => {
        formData.append('images', file);
      });

      const response = await api.post('/requests', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      // Redirect to the active request tracker
      navigate(`/active-request/${response.data.data._id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit request');
    }
  };

  return (
    <div className="pt-24 pb-20 min-h-screen bg-slate-50 dark:bg-slate-950 flex justify-center">
      <div className="max-w-3xl w-full px-6">
        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 p-8">
          <div className="flex items-center gap-3 mb-8 pb-6 border-b dark:border-slate-800">
            <div className="w-12 h-12 bg-red-100 dark:bg-red-900/30 text-red-600 rounded-full flex items-center justify-center">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold dark:text-white">Request Assistance</h1>
              <p className="text-sm text-slate-500">Provide details so we can send the right help.</p>
            </div>
          </div>

          {error && <div className="bg-red-50 text-red-500 p-3 rounded-lg mb-6 text-sm">{error}</div>}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
            
            {/* Step 1: Location */}
            <section>
              <h2 className="text-lg font-bold mb-3 dark:text-white flex items-center">
                <span className="bg-blue-600 text-white w-6 h-6 rounded-full flex items-center justify-center text-sm mr-2">1</span> 
                Where are you?
              </h2>
              <MapPicker onLocationSelect={setLocation} />
              {!location && <p className="text-sm text-slate-500 mt-2">We need your coordinates to dispatch a vehicle.</p>}
            </section>

            {/* Step 2: Problem */}
            <section>
              <h2 className="text-lg font-bold mb-3 dark:text-white flex items-center">
                <span className="bg-blue-600 text-white w-6 h-6 rounded-full flex items-center justify-center text-sm mr-2">2</span> 
                What's the issue?
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-4">
                {['towing', 'fuel', 'tire', 'battery', 'lockout', 'other'].map((type) =>
                <button
                  key={type}
                  type="button"
                  onClick={() => setValue('problemType', type)}
                  className={`p-3 border rounded-lg capitalize text-sm font-medium transition ${
                  problemType === type ?
                  'border-blue-600 bg-blue-50 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300' :
                  'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800'}`
                  }>
                  
                    {type}
                  </button>
                )}
              </div>
              
              <label className="block text-sm font-medium mb-1 dark:text-slate-300">Additional Details</label>
              <textarea
                {...register('description')}
                rows={3}
                placeholder="E.g. Is the car in a ditch? Special vehicle dimensions?"
                className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none dark:bg-slate-800 dark:border-slate-700 dark:text-white" />
              
            </section>

            {/* Step 3: Photos */}
            <section>
              <h2 className="text-lg font-bold mb-3 dark:text-white flex items-center">
                <span className="bg-blue-600 text-white w-6 h-6 rounded-full flex items-center justify-center text-sm mr-2">3</span> 
                Photos (Optional)
              </h2>
              <FileUpload onFilesChange={setImages} maxFiles={3} />
            </section>

            <div className="pt-6 border-t dark:border-slate-800">
              <button
                type="submit"
                disabled={isSubmitting || !location}
                className="w-full bg-blue-600 text-white font-bold text-lg py-4 rounded-xl shadow-lg hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed">
                
                {isSubmitting ? 'Locating Nearby Providers...' : 'Request Rescue Now'}
              </button>
            </div>
          </form>

        </div>
      </div>
    </div>);

};

export default ServiceRequest;