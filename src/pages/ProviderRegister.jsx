import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';
// Assuming shadcn is installed in components/ui


// Let's create a robust standard fallback in case shadcn absolute paths aren't right
const providerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  phone: z.string().min(10, 'Valid phone number required'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  serviceRadius: z.string().min(1, 'Service radius is required'),
  services: z.array(z.string()).min(1, 'Please select at least one service')
});



const serviceOptions = [
{ id: 'towing', label: 'Towing' },
{ id: 'fuel', label: 'Fuel Delivery' },
{ id: 'tire', label: 'Flat Tire' },
{ id: 'battery', label: 'Battery Jump' },
{ id: 'lockout', label: 'Lockout' }];


export const ProviderRegister = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [step, setStep] = useState(1);

  const { register, handleSubmit, setValue, watch, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(providerSchema),
    defaultValues: {
      services: []
    }
  });

  const selectedServices = watch('services');

  const handleServiceToggle = (id) => {
    const current = [...selectedServices];
    if (current.includes(id)) {
      setValue('services', current.filter((s) => s !== id), { shouldValidate: true });
    } else {
      setValue('services', [...current, id], { shouldValidate: true });
    }
  };

  const onSubmit = async (data) => {
    try {
      let location = null;
      
      // Attempt to get geolocation
      try {
        const position = await new Promise((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(resolve, reject);
        });
        location = {
          type: 'Point',
          coordinates: [position.coords.longitude, position.coords.latitude]
        };
      } catch (geoErr) {
        console.warn('Geolocation failed, registering without location:', geoErr);
      }

      const payload = {
        ...data,
        serviceRadius: parseInt(data.serviceRadius, 10),
        vehicleTypes: ['van', 'tow_truck'],
        location
      };

      const response = await api.post('/auth/provider/register', payload);
      login({ accessToken: response.data.data.accessToken });
      navigate('/provider');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-slate-900 px-4 py-12">
      <div className="max-w-lg w-full bg-white dark:bg-slate-800 p-8 rounded-xl shadow-lg border border-gray-100 dark:border-slate-700">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Partner with Us</h2>
          <p className="text-gray-500 text-sm mt-2">Step {step} of 2 - {step === 1 ? 'Personal Details' : 'Service Details'}</p>
        </div>

        {error && <div className="bg-red-50 text-red-500 p-3 rounded mb-4 text-sm font-medium border border-red-200">{error}</div>}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          
          {step === 1 &&
          <div className="space-y-4 animate-in fade-in">
              <div>
                <label className="block text-sm font-medium mb-1">Company / Full Name</label>
                <input
                {...register('name')}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none dark:bg-slate-700 dark:border-slate-600" />
              
                {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Email</label>
                <input
                {...register('email')}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none dark:bg-slate-700 dark:border-slate-600" />
              
                {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Phone Number</label>
                <input
                {...register('phone')}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none dark:bg-slate-700 dark:border-slate-600" />
              
                {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone.message}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Password</label>
                <input
                type="password"
                {...register('password')}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none dark:bg-slate-700 dark:border-slate-600" />
              
                {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>}
              </div>

              <button
              type="button"
              onClick={() => setStep(2)}
              className="w-full bg-slate-900 dark:bg-slate-100 dark:text-slate-900 text-white font-semibold py-2 rounded-lg hover:bg-slate-800 transition mt-4">
              
                Next Step
              </button>
            </div>
          }

          {step === 2 &&
          <div className="space-y-6 animate-in slide-in-from-right">
              <div>
                <label className="block text-sm font-medium mb-3">What services do you offer?</label>
                <div className="grid grid-cols-2 gap-3">
                  {serviceOptions.map((opt) =>
                <div key={opt.id} className="flex items-center space-x-2 border p-3 rounded-lg dark:border-slate-600">
                      <input
                    type="checkbox"
                    id={opt.id}
                    checked={selectedServices.includes(opt.id)}
                    onChange={() => handleServiceToggle(opt.id)}
                    className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500" />
                  
                      <label htmlFor={opt.id} className="text-sm cursor-pointer ml-2 flex-grow">{opt.label}</label>
                    </div>
                )}
                </div>
                {errors.services && <p className="text-red-500 text-xs mt-1">{errors.services.message}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Service Radius (in km)</label>
                <input
                type="number"
                {...register('serviceRadius')}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none dark:bg-slate-700 dark:border-slate-600"
                placeholder="e.g. 50" />
              
                {errors.serviceRadius && <p className="text-red-500 text-xs mt-1">{errors.serviceRadius.message}</p>}
              </div>

              <div className="flex gap-3">
                <button
                type="button"
                onClick={() => setStep(1)}
                className="w-1/3 bg-gray-200 text-gray-800 font-semibold py-2 rounded-lg hover:bg-gray-300 transition">
                
                  Back
                </button>
                <button
                type="submit"
                disabled={isSubmitting}
                className="w-2/3 bg-blue-600 text-white font-semibold py-2 rounded-lg hover:bg-blue-700 transition disabled:opacity-50">
                
                  {isSubmitting ? 'Registering...' : 'Complete Registration'}
                </button>
              </div>
            </div>
          }

        </form>
        
        {step === 1 &&
        <p className="text-center mt-6 text-sm text-gray-600 dark:text-gray-400">
            Already a provider? <Link to="/login" className="text-blue-600 font-medium hover:underline">Log in</Link>
          </p>
        }
      </div>
    </div>);

};

export default ProviderRegister;