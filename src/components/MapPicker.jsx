import { useEffect, useState } from 'react';

// Using a simple HTML5 geolocation based picker instead of full google maps embed for speed, 
// normally this would be a Leaflet <MapContainer> with drag marker.
export const MapPicker = ({ onLocationSelect }) => {
  const [status, setStatus] = useState('Fetching your location...');

  useEffect(() => {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setStatus('Location acquired via GPS.');
        onLocationSelect({ lat: pos.coords.latitude, lng: pos.coords.longitude, address: 'GPS Location' });
      },
      (err) => {
        setStatus('Failed to get location. Please allow access.');
      }
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="h-48 w-full bg-slate-100 dark:bg-slate-800 rounded-lg flex items-center justify-center border text-center p-4">
      <div className="text-slate-500">
        <p className="font-semibold text-lg">{status}</p>
        <p className="text-sm mt-2">In a production environment, this would display an interactive Leaflet/Google Map.</p>
      </div>
    </div>);

};