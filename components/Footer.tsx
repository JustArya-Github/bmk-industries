import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin, Linkedin, Shield } from 'lucide-react';

const Footer: React.FC = () => {
  return (
    <footer className="bg-bmk-primary text-white pt-16 pb-8 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-6">

          {/* Company Info */}
          <div>
            <div className="mb-2 -mt-6  ">
              <img
                src="/images/bmk.webp"
                alt="BMK Industries"
                className="h-28 w-auto object-contain brightness-0 invert"
              />
            </div>
            <p className="text-white text-sm leading-relaxed mb-6">
              Trusted manufacturer and global supplier of industrial instrumentation and automation solutions.
            </p>
            <div className="flex space-x-4">
              <a href="https://www.linkedin.com/company/bmk-industries/" target="_blank" rel="noopener noreferrer" className="text-white hover:text-slate-200 transition-colors">
                <Linkedin size={20} />
              </a>
            </div>
          </div>

          {/* Products */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-widest mb-6 text-white">Products</h3>
            <ul className="space-y-3">
              <li><Link to="/products" className="text-white hover:text-slate-200 text-sm transition-colors">Pressure Instruments</Link></li>
              <li><Link to="/products" className="text-white hover:text-slate-200 text-sm transition-colors">Temperature Instruments</Link></li>
              <li><Link to="/products" className="text-white hover:text-slate-200 text-sm transition-colors">Flow Measurement</Link></li>
              <li><Link to="/products" className="text-white hover:text-slate-200 text-sm transition-colors">Level Measurement</Link></li>
              <li><Link to="/products" className="text-white hover:text-slate-200 text-sm transition-colors">Manifold Valves</Link></li>
            </ul>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-widest mb-6 text-white">Quick Links</h3>
            <ul className="space-y-3">
              <li><Link to="/about" className="text-white hover:text-slate-200 text-sm transition-colors">Company Profile</Link></li>
              <li><Link to="/industries" className="text-white hover:text-slate-200 text-sm transition-colors">Industries Served</Link></li>
              <li><Link to="/quality" className="text-white hover:text-slate-200 text-sm transition-colors">Quality Assurance</Link></li>
              <li><Link to="/contact" className="text-white hover:text-slate-200 text-sm transition-colors">Contact Us</Link></li>
              <li><Link to="/blog" className="text-white hover:text-slate-200 text-sm transition-colors">Technical Blog & Insights</Link></li>
              <li><Link to="/request-quote" className="text-white hover:text-slate-200 text-sm transition-colors">Request Quote</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-widest mb-6 text-white">Contact Us</h3>
            <ul className="space-y-4">
              <li className="flex items-start gap-3">
                <MapPin size={18} className="text-white mt-1 shrink-0" />
                <a
                  href="https://maps.google.com/?q=Siddhivanayak,+Ganesh+Nagar,+Vapi+–+396191,+Gujarat,+India"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-white text-sm hover:text-slate-200 transition-colors"
                >
                  Siddhivanayak, Ganesh Nagar,<br />
                  Vapi – 396191, Gujarat, India
                </a>
              </li>
              <li className="flex items-start gap-3">
                <Phone size={18} className="text-white mt-1 shrink-0" />
                <div className="flex flex-col gap-1">
                  <a href="tel:+918735911233" className="text-white text-sm hover:text-slate-200 transition-colors">+91 87359 11233</a>
                  <a href="tel:+917485943032" className="text-white text-sm hover:text-slate-200 transition-colors">+91 74859 43032</a>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Mail size={18} className="text-white mt-1 shrink-0" />
                <div className="flex flex-col gap-1">
                  <a href="mailto:sales@bmkindustries.in" className="text-white text-sm hover:text-slate-200 transition-colors">
                    sales@bmkindustries.in
                  </a>
                  <a href="mailto:info@bmkindustries.in" className="text-white text-sm hover:text-slate-200 transition-colors">
                    info@bmkindustries.in
                  </a>
                </div>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10 pt-8 flex justify-center">
          <p className="text-white/80 text-xs">© {new Date().getFullYear()} BMK Industries. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;