import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { UserCircle, Camera, Check } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';

export const Profile = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [avatar, setAvatar] = useState(null);
  const [preview, setPreview] = useState(user?.avatar?.url || '');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleAvatarChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setAvatar(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSuccess(false);

    try {
      const formData = new FormData();
      formData.append('name', name);
      formData.append('phone', phone);
      if (avatar) {
        formData.append('avatar', avatar);
      }

      await api.put('/users/profile', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      queryClient.invalidateQueries({ queryKey: ['authUser'] });
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      console.error(err);
      alert('Failed to update profile');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!user) return null;

  return (
    <div className="pt-24 pb-20 min-h-screen bg-slate-50 dark:bg-slate-950 flex justify-center">
      <div className="w-full max-w-2xl px-6">
        <h1 className="text-3xl font-bold dark:text-white mb-8">Profile Settings</h1>

        <div className="bg-white dark:bg-slate-900 p-8 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800">
          
          <form onSubmit={handleUpdate} className="space-y-6">
            <div className="flex flex-col items-center sm:items-start sm:flex-row gap-6 mb-8">
              <div className="relative">
                {preview ?
                <img src={preview} alt="Avatar" className="w-24 h-24 rounded-full object-cover border-4 border-white shadow-md dark:border-slate-800" /> :

                <UserCircle className="w-24 h-24 text-slate-300 dark:text-slate-700" />
                }
                <label className="absolute bottom-0 right-0 bg-blue-600 text-white p-2 rounded-full cursor-pointer hover:bg-blue-700 transition shadow-lg">
                  <Camera className="w-4 h-4" />
                  <input type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
                </label>
              </div>
              <div className="mt-2 text-center sm:text-left">
                <p className="font-semibold text-xl dark:text-white">{user.name}</p>
                <p className="text-slate-500 capitalize">{user.role} Account</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium mb-1 dark:text-slate-300">Full Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none dark:bg-slate-800 dark:border-slate-700 dark:text-white" />
                
              </div>
              <div>
                <label className="block text-sm font-medium mb-1 dark:text-slate-300">Email (Cannot be changed)</label>
                <input
                  type="text"
                  value={user.email}
                  disabled
                  className="w-full px-4 py-2 border rounded-lg bg-slate-50 text-slate-500 outline-none dark:bg-slate-800/50 dark:border-slate-700" />
                
              </div>
              <div>
                <label className="block text-sm font-medium mb-1 dark:text-slate-300">Phone Number</label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none dark:bg-slate-800 dark:border-slate-700 dark:text-white" />
                
              </div>
            </div>

            <div className="pt-4 border-t dark:border-slate-800 flex items-center justify-between">
              {success ?
              <div className="flex items-center text-green-600 font-medium"><Check className="w-5 h-5 mr-2" /> Saved successfully!</div> :
              <div></div>}
              <button
                type="submit"
                disabled={isSubmitting}
                className="bg-blue-600 text-white font-semibold py-2 px-6 rounded-lg hover:bg-blue-700 transition disabled:opacity-50">
                
                {isSubmitting ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>

        </div>
      </div>
    </div>);

};

export default Profile;