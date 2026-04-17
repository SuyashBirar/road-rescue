import { Link } from 'react-router-dom';
import { Truck, Battery, Droplets, Wrench, Key, AlertTriangle } from 'lucide-react';

const availableServices = [
{ id: 'towing', title: 'Towing Service', desc: 'Secure transportation for your disabled vehicle.', icon: Truck, color: 'text-blue-500', bg: 'bg-blue-100 dark:bg-blue-900/30' },
{ id: 'battery', title: 'Battery Jump', desc: 'Quick jump-starts for dead batteries.', icon: Battery, color: 'text-yellow-500', bg: 'bg-yellow-100 dark:bg-yellow-900/30' },
{ id: 'fuel', title: 'Fuel Delivery', desc: 'Out of gas? We will deliver enough to get you to a station.', icon: Droplets, color: 'text-green-500', bg: 'bg-green-100 dark:bg-green-900/30' },
{ id: 'tire', title: 'Flat Tire', desc: 'Tire changes and temporary patching on the spot.', icon: Wrench, color: 'text-slate-500', bg: 'bg-slate-200 dark:bg-slate-800' },
{ id: 'lockout', title: 'Lockout', desc: 'Locked your keys inside? We can open the door safely.', icon: Key, color: 'text-purple-500', bg: 'bg-purple-100 dark:bg-purple-900/30' },
{ id: 'other', title: 'Other Emergency', desc: 'Ditch recovery and mechanical first aid.', icon: AlertTriangle, color: 'text-red-500', bg: 'bg-red-100 dark:bg-red-900/30' }];


export const Services = () => {
  return (
    <div className="pt-24 pb-20 bg-slate-50 dark:bg-slate-950 min-h-screen">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-16">
          <h1 className="text-4xl font-extrabold text-slate-900 dark:text-white mb-4">Our Services</h1>
          <p className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">Select the type of emergency assistance you need. We'll connect you with a specialist immediately.</p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {availableServices.map((service) => {
            const Icon = service.icon;
            return (
              <Link to={`/request?type=${service.id}`} key={service.id} className="group block">
                <div className="bg-white dark:bg-slate-900 p-8 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 hover:shadow-xl hover:-translate-y-1 transition duration-300">
                  <div className={`w-14 h-14 ${service.bg} ${service.color} rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
                    <Icon className="w-7 h-7" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">{service.title}</h3>
                  <p className="text-slate-500 dark:text-slate-400 leading-relaxed">{service.desc}</p>
                </div>
              </Link>);

          })}
        </div>
      </div>
    </div>);

};

export default Services;