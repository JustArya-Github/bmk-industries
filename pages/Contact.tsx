import React, { useState, useRef } from 'react';
import emailjs from '@emailjs/browser';
import { Mail, Phone, MapPin, Send, MessageSquare, CheckCircle, AlertCircle, Loader } from 'lucide-react';
import Button from '../components/Button';
import AnimatedSection from '../components/AnimatedSection';

// ⚠️ REPLACE THESE with your EmailJS credentials from https://www.emailjs.com
const EMAILJS_SERVICE_ID = 'YOUR_SERVICE_ID';
const EMAILJS_TEMPLATE_ID = 'YOUR_TEMPLATE_ID';
const EMAILJS_PUBLIC_KEY = 'YOUR_PUBLIC_KEY';

const Contact: React.FC = () => {
  const formRef = useRef<HTMLFormElement>(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    countryCode: '+91',
    subject: '',
    message: ''
  });

  const countryCodes = [
    { code: '+91', country: 'IN' },
    { code: '+1', country: 'US/CA' },
    { code: '+44', country: 'UK' },
    { code: '+971', country: 'UAE' },
    { code: '+65', country: 'SG' },
    { code: '+61', country: 'AU' },
    { code: '+49', country: 'DE' },
    { code: '+33', country: 'FR' },
    { code: '+81', country: 'JP' },
    { code: '+86', country: 'CN' },
  ];

  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    
    // Strict numeric validation for phone
    if (name === 'phone') {
      const numericValue = value.replace(/[^0-9]/g, '');
      setFormData(prev => ({ ...prev, [name]: numericValue }));
      return;
    }
    
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('loading');
    
    try {
      const fullPhone = formData.phone ? `\nPhone: ${formData.countryCode} ${formData.phone}` : '';
      const subject = encodeURIComponent(formData.subject || "Contact Inquiry - BMK Industries");
      const body = encodeURIComponent(
        `Name: ${formData.name}\n` +
        `Email: ${formData.email}${fullPhone}\n\n` +
        `Message:\n${formData.message}`
      );
      
      const mailtoLink = `mailto:info@bmkindustries.in?subject=${subject}&body=${body}`;
      
      // Open the mail client
      window.location.href = mailtoLink;
      
      setStatus('success');
      setFormData({ name: '', email: '', phone: '', countryCode: '+91', subject: '', message: '' });
      
      // Reset status after a few seconds
      setTimeout(() => setStatus('idle'), 5000);
    } catch (err) {
      console.error('Submission error:', err);
      setStatus('error');
    }
  };

  return (
    <div className="min-h-screen bg-bmk-light">
      <div className="bg-bmk-primary text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-display font-bold mb-4">Contact Us</h1>
          <p className="text-white/90">Get in touch with our team for general inquiries and support.</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          
          {/* Contact Information */}
          <AnimatedSection direction="left" className="lg:col-span-1">
            <div className="space-y-8">
            <div>
              <h2 className="text-2xl font-display font-bold text-bmk-primary mb-4">BMK Industries Headquarters</h2>
              <p className="text-slate-600 text-sm leading-relaxed">
                Our team is available to answer your questions regarding our company, products, or distribution network.
              </p>
            </div>

            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <MapPin className="text-bmk-primary mt-1 shrink-0" size={24} />
                <div>
                  <h4 className="font-bold text-bmk-primary">Address</h4>
                  <p className="text-slate-600 text-sm mt-1">
                    <a href="https://maps.google.com/?q=Siddhivanayak,+Ganesh+Nagar,+Vapi,+Gujarat+396191+India" target="_blank" rel="noopener noreferrer" className="hover:text-bmk-primary hover:underline transition-colors">
                      Siddhivanayak, Ganesh Nagar,<br/>
                      Vapi, Gujarat – 396191<br/>
                      India
                    </a>
                  </p>
                </div>
              </div>
              
              <div className="flex items-start gap-4">
                <Phone className="text-bmk-primary mt-1 shrink-0" size={24} />
                <div>
                  <h4 className="font-bold text-bmk-primary">Phone</h4>
                  <p className="text-slate-600 text-sm mt-1">
                    <a href="tel:+918735911233" className="hover:text-bmk-primary hover:underline transition-colors">+91 87359 11233</a>
                  </p>
                  <p className="text-slate-400 text-xs mt-1">Mon-Sat: 10:00 AM – 6:00 PM</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <Mail className="text-bmk-primary mt-1 shrink-0" size={24} />
                <div>
                  <h4 className="font-bold text-bmk-primary">Email</h4>
                  <p className="text-slate-600 text-sm mt-1">
                    <a href="mailto:sales@bmkindustries.in" className="hover:text-bmk-primary hover:underline transition-colors block">sales@bmkindustries.in</a>
                    <a href="mailto:info@bmkindustries.in" className="hover:text-bmk-primary hover:underline transition-colors block">info@bmkindustries.in</a>
                  </p>
                </div>
              </div>
            </div>
            

          </div>
          </AnimatedSection>

          {/* General Inquiry Form */}
          <AnimatedSection direction="right" className="lg:col-span-2">
            <div className="bg-white p-8 md:p-10 rounded-sm shadow-sm border border-slate-200">
            <h3 className="text-xl font-display font-bold text-bmk-primary mb-8 border-b border-slate-100 pb-4 flex items-center gap-2">
              <MessageSquare size={20} /> Send us a Message
            </h3>
            {status === 'success' && (
              <div className="flex items-start gap-3 bg-green-50 border border-green-200 text-green-800 rounded-sm px-5 py-4 mb-6">
                <CheckCircle size={20} className="shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-sm">Message Sent!</p>
                  <p className="text-xs mt-1 text-green-700">Thank you for reaching out. We'll get back to you within 1–2 business days.</p>
                </div>
              </div>
            )}

            {status === 'error' && (
              <div className="flex items-start gap-3 bg-red-50 border border-red-200 text-red-800 rounded-sm px-5 py-4 mb-6">
                <AlertCircle size={20} className="shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-sm">Failed to Send</p>
                  <p className="text-xs mt-1 text-red-700">Something went wrong. Please email us directly at <a href="mailto:sales@bmkindustries.in" className="underline">sales@bmkindustries.in</a> or <a href="mailto:info@bmkindustries.in" className="underline">info@bmkindustries.in</a></p>
                </div>
              </div>
            )}

            <form ref={formRef} onSubmit={handleSubmit} className="space-y-6">
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Name</label>
                  <input 
                    type="text" 
                    name="name"
                    required
                    value={formData.name}
                    onChange={handleChange}
                    className="w-full border border-slate-300 rounded-sm px-4 py-3 text-sm focus:outline-none focus:border-bmk-primary focus:ring-1 focus:ring-bmk-primary"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Email Address</label>
                  <input 
                    type="email" 
                    name="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full border border-slate-300 rounded-sm px-4 py-3 text-sm focus:outline-none focus:border-bmk-primary focus:ring-1 focus:ring-bmk-primary"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Phone Number</label>
                  <div className="flex gap-2">
                    <select
                      name="countryCode"
                      value={formData.countryCode}
                      onChange={handleChange}
                      className="w-24 border border-slate-300 rounded-sm px-2 py-3 text-sm focus:outline-none focus:border-bmk-primary focus:ring-1 focus:ring-bmk-primary bg-slate-50"
                    >
                      {countryCodes.map(c => (
                        <option key={c.code} value={c.code}>{c.code} ({c.country})</option>
                      ))}
                    </select>
                    <input 
                      type="tel" 
                      name="phone"
                      placeholder="Numbers only"
                      value={formData.phone}
                      onChange={handleChange}
                      className="flex-1 border border-slate-300 rounded-sm px-4 py-3 text-sm focus:outline-none focus:border-bmk-primary focus:ring-1 focus:ring-bmk-primary"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Subject</label>
                  <input 
                    type="text" 
                    name="subject"
                    required
                    value={formData.subject}
                    onChange={handleChange}
                    className="w-full border border-slate-300 rounded-sm px-4 py-3 text-sm focus:outline-none focus:border-bmk-primary focus:ring-1 focus:ring-bmk-primary"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Message</label>
                <textarea 
                  name="message"
                  rows={6}
                  required
                  value={formData.message}
                  onChange={handleChange}
                  className="w-full border border-slate-300 rounded-sm px-4 py-3 text-sm focus:outline-none focus:border-bmk-primary focus:ring-1 focus:ring-bmk-primary"
                  placeholder="How can we help you?"
                ></textarea>
              </div>

              <div className="pt-2">
                <Button
                  type="submit"
                  size="lg"
                  className="w-full md:w-auto px-12"
                  disabled={status === 'loading'}
                >
                  {status === 'loading' ? (
                    <><Loader size={18} className="mr-2 animate-spin" /> Sending...</>
                  ) : (
                    <><Send size={18} className="mr-2" /> Send Message</>
                  )}
                </Button>
              </div>
            </form>
          </div>
          </AnimatedSection>

        </div>
      </div>
    </div>
  );
};

export default Contact;