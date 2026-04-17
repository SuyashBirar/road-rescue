import { Link } from 'react-router-dom';
import { ArrowRight, Shield, Clock, MapPin } from 'lucide-react';
import useEmblaCarousel from 'embla-carousel-react';
import { useEffect } from 'react';

export const Home = () => {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true });

  useEffect(() => {
    if (emblaApi) {
      const interval = setInterval(() => {
        emblaApi.scrollNext();
      }, 4000);
      return () => clearInterval(interval);
    }
  }, [emblaApi]);

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden bg-slate-900 border-b border-slate-800">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1544620347-c4fd4a3d5934?q=80&w=2069&auto=format&fit=crop')] bg-cover bg-center opacity-20 filter grayscale"></div>
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/80 to-transparent"></div>
        
        <div className="max-w-7xl mx-auto px-6 relative z-10 text-center">
          <h1 className="text-5xl md:text-7xl font-extrabold text-white tracking-tight mb-8">
            Stuck on the road? <br className="hidden md:block" />
            <span className="text-blue-500">We've got your back.</span>
          </h1>
          <p className="text-lg md:text-xl text-slate-300 max-w-2xl mx-auto mb-10">
            Connect instantly with verified roadside assistance professionals near you. 24/7 support for towing, flat tires, dead batteries, and more.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link to="/services" className="bg-blue-600 text-white hover:bg-blue-700 px-8 py-4 rounded-full font-bold text-lg transition flex items-center shadow-lg shadow-blue-600/30">
              Get Help Now <ArrowRight className="ml-2 w-5 h-5" />
            </Link>
            <Link to="/provider-register" className="bg-slate-800 text-white hover:bg-slate-700 px-8 py-4 rounded-full font-bold text-lg transition flex items-center border border-slate-700">
              Become a Provider
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-24 bg-white dark:bg-slate-950">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold dark:text-white">Why Choose RoadRescue?</h2>
            <p className="text-slate-500 mt-4 max-w-xl mx-auto">We combine modern technology with vast networks of professionals to deliver the fastest emergency response.</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-12">
            <div className="text-center p-6">
              <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/30 rounded-2xl flex items-center justify-center mx-auto mb-6 text-blue-600">
                <Clock className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold mb-3 dark:text-white">Rapid Response</h3>
              <p className="text-slate-500 dark:text-slate-400">Our intelligent routing connects you to the closest available provider in seconds.</p>
            </div>
            <div className="text-center p-6 border-x border-transparent md:border-slate-100 dark:md:border-slate-800">
              <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-2xl flex items-center justify-center mx-auto mb-6 text-green-600">
                <Shield className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold mb-3 dark:text-white">Verified Pros</h3>
              <p className="text-slate-500 dark:text-slate-400">Every provider undergoes strict background checks and skill verification.</p>
            </div>
            <div className="text-center p-6">
              <div className="w-16 h-16 bg-orange-100 dark:bg-orange-900/30 rounded-2xl flex items-center justify-center mx-auto mb-6 text-orange-600">
                <MapPin className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold mb-3 dark:text-white">Live Tracking</h3>
              <p className="text-slate-500 dark:text-slate-400">Watch your assigned rescue vehicle approach on a live high-definition map.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Carousel */}
      <section className="py-24 bg-slate-50 dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h2 className="text-3xl font-bold mb-12 dark:text-white">Trusted by thousands of drivers</h2>
          
          <div className="embla overflow-hidden" ref={emblaRef}>
            <div className="embla__container flex">
              {[
              { id: 1, text: "My battery died at 2 AM. RoadRescue had someone there in 15 minutes. Absolute lifesavers!", author: "Sarah Jenkins" },
              { id: 2, text: "The live tracking feature gave me so much peace of mind while stuck on the highway.", author: "Marcus Thorne" },
              { id: 3, text: "Very transparent pricing. No hidden fees. The tow truck driver was incredibly professional.", author: "Elena Rodriguez" }].
              map((t) =>
              <div key={t.id} className="embla__slide flex-[0_0_100%] min-w-0 p-4">
                  <div className="bg-white dark:bg-slate-800 p-8 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 mx-4">
                    <p className="text-xl text-slate-700 dark:text-slate-300 italic mb-6">"{t.text}"</p>
                    <p className="font-bold text-blue-600">— {t.author}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
      
      {/* Footer */}
      <footer className="bg-slate-950 text-slate-400 py-12 border-t border-slate-800 text-center">
        <p>© 2026 RoadRescue Connect. All rights reserved.</p>
      </footer>
    </div>);

};

export default Home;