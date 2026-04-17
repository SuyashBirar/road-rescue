import { ChevronDown, ChevronUp } from 'lucide-react';
import { useState } from 'react';

const faqs = [
{ q: "How fast will help arrive?", a: "Estimated arrival times typically range from 15 to 45 minutes depending on your location and the availability of nearby providers." },
{ q: "How is pricing determined?", a: "Pricing is transparent and based on a base dispatch fee plus mileage and the specific service required. An estimated cost is always shown before booking." },
{ q: "Are the service providers vetted?", a: "Yes. Every provider on RoadRescue undergoes a strict identity, license, and background check before they are approved to accept jobs." },
{ q: "Can I cancel my request?", a: "You can cancel a request without penalty as long as the provider hasn't been dispatched, or if you cancel within 5 minutes of making the request." }];


export const Help = () => {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <div className="pt-24 pb-20 min-h-screen bg-white dark:bg-slate-950">
      <div className="max-w-4xl mx-auto px-6">
        <div className="text-center mb-16">
          <h1 className="text-4xl font-extrabold text-slate-900 dark:text-white mb-4">Help & Support</h1>
          <p className="text-lg text-slate-600 dark:text-slate-400">Everything you need to know about using RoadRescue safely and efficiently.</p>
        </div>

        <div className="grid md:grid-cols-5 gap-12">
          <div className="md:col-span-3 space-y-4">
            <h2 className="text-2xl font-bold mb-6 dark:text-white">Frequently Asked Questions</h2>
            {faqs.map((faq, index) =>
            <div
              key={index}
              className="border dark:border-slate-800 rounded-lg overflow-hidden transition-all duration-200">
              
                <button
                className="w-full text-left p-4 flex justify-between items-center bg-slate-50 dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 focus:outline-none"
                onClick={() => setOpenIndex(openIndex === index ? null : index)}>
                
                  <span className="font-semibold text-slate-800 dark:text-slate-200">{faq.q}</span>
                  {openIndex === index ? <ChevronUp className="w-5 h-5 text-slate-500" /> : <ChevronDown className="w-5 h-5 text-slate-500" />}
                </button>
                {openIndex === index &&
              <div className="p-4 bg-white dark:bg-slate-950 border-t dark:border-slate-800 text-slate-600 dark:text-slate-400">
                    {faq.a}
                  </div>
              }
              </div>
            )}
          </div>

          <div className="md:col-span-2">
            <div className="bg-blue-50 dark:bg-blue-900/10 p-6 rounded-2xl border border-blue-100 dark:border-blue-900/30">
              <h2 className="text-xl font-bold mb-4 text-blue-900 dark:text-blue-100">Still need help?</h2>
              <p className="text-blue-700/80 dark:text-blue-300 mb-6 text-sm">Our support team is available 24/7 to assist with emergencies or technical issues.</p>
              
              <form className="space-y-4">
                <input
                  type="text"
                  placeholder="Your Name"
                  className="w-full px-4 py-2 border border-blue-200 dark:border-blue-800 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white dark:bg-slate-900 dark:text-white" />
                
                <input
                  type="email"
                  placeholder="Your Email"
                  className="w-full px-4 py-2 border border-blue-200 dark:border-blue-800 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white dark:bg-slate-900 dark:text-white" />
                
                <textarea
                  rows={4}
                  placeholder="How can we help?"
                  className="w-full px-4 py-2 border border-blue-200 dark:border-blue-800 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white dark:bg-slate-900 dark:text-white">
                </textarea>
                <button
                  type="button"
                  className="w-full bg-blue-600 text-white font-semibold py-2 rounded-lg hover:bg-blue-700 transition"
                  onClick={(e) => {e.preventDefault();alert('Message sent to support.');}}>
                  
                  Send Message
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>);

};

export default Help;