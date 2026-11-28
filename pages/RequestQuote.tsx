import React, { useState, useEffect } from 'react';
import { Package, Plus, Trash2, Send, Loader } from 'lucide-react';

import { useLocation } from 'react-router-dom';
import emailjs from '@emailjs/browser';
import Button from '../components/Button';
import PhoneInput from 'react-phone-input-2';
import 'react-phone-input-2/lib/style.css';

import { useProducts } from '../context/ProductContext';
import AnimatedSection from '../components/AnimatedSection';

interface QuoteItem {
  id: string;
  name: string;
  quantity: number;
}

const RequestQuote: React.FC = () => {
  const { products: PRODUCTS, isLoading, categories, customDomains } = useProducts();

  const location = useLocation();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    message: ''
  });
  // State for Product Selection
  const [quoteItems, setQuoteItems] = useState<QuoteItem[]>([]);
  const [selectedProductId, setSelectedProductId] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [showSuccess, setShowSuccess] = useState(false);

  
  const PREFERRED_ORDER = [
    'Pressure Instrumentation',
    'Temperature Instrumentation',
    'Level Instrumentation',
    'Valves & Accessories',
    'Flameproof Products'
  ];

  const sortedDomains = [...customDomains].sort((a, b) => {
    const idxA = PREFERRED_ORDER.indexOf(a);
    const idxB = PREFERRED_ORDER.indexOf(b);
    if (idxA !== -1 && idxB !== -1) return idxA - idxB;
    if (idxA !== -1) return -1;
    if (idxB !== -1) return 1;
    return a.localeCompare(b);
  });




  // Initialize selected product from URL query params
  useEffect(() => {
    const params = new URLSearchParams(location.search);

    const prodId = params.get('product');
    if (prodId && PRODUCTS.length > 0) {
      const product = PRODUCTS.find(p => p.id === prodId);
      if (product) {
        setQuoteItems(prev => {
          const exists = prev.find(item => item.id === prodId);
          if (exists) return prev;
          return [...prev, { id: product.id, name: product.name, quantity: 1 }];
        });
        // Clear selection to avoid confusion
        setSelectedProductId('');
      }
    }
  }, [location, PRODUCTS]);


  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handlePhoneChange = (value: string) => {
    setFormData(prev => ({ ...prev, phone: value }));
  };

  const handleAddItem = () => {
    if (!selectedProductId) return;
    
    const product = PRODUCTS.find(p => p.id === selectedProductId);
    if (product) {
      // Check if item already exists
      const existingItemIndex = quoteItems.findIndex(item => item.id === selectedProductId);
      
      if (existingItemIndex >= 0) {
        // Update quantity if already exists
        const newItems = [...quoteItems];
        newItems[existingItemIndex].quantity += quantity;
        setQuoteItems(newItems);
      } else {
        // Add new item
        setQuoteItems([...quoteItems, { id: product.id, name: product.name, quantity }]);
      }
      
      // Reset selection
      setSelectedProductId('');
      setQuantity(1);
    }
  };

  const handleRemoveItem = (id: string) => {
    setQuoteItems(quoteItems.filter(item => item.id !== id));
  };

  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    let currentItems = [...quoteItems];
    
    // If list is empty but a product is currently selected in the dropdown, auto-add it
    if (currentItems.length === 0 && selectedProductId) {
      const product = PRODUCTS.find(p => p.id === selectedProductId);
      if (product) {
        currentItems = [{ id: product.id, name: product.name, quantity }];
        setQuoteItems(currentItems);
      }
    }

    if (currentItems.length === 0) {
      alert("Please add at least one product to your quotation request.");
      return;
    }

    setIsSubmitting(true);
    
    try {
      const response = await fetch('/api/send_quote.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name:    formData.name,
          company: formData.company,
          email:   formData.email,
          phone:   formData.phone,
          message: formData.message,
          items:   currentItems.map(item => ({
            id:       item.id,
            name:     item.name,
            quantity: item.quantity,
          })),
        }),
      });

      const result = await response.json();

      if (result.success) {
        setShowSuccess(true);
        setFormData({ name: '', email: '', phone: '', company: '', message: '' });
        setQuoteItems([]);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        throw new Error(result.error || 'Submission failed');
      }
      
    } catch (err: any) {
      console.error('Quote submission error:', err);
      
      // Fallback to mailto if server is unreachable
      const itemsList = currentItems.map(item => `- ${item.name} (Qty: ${item.quantity})`).join('\n');
      const fullPhone = `+${formData.phone}`;
      const fullMessage = `Name: ${formData.name}\nCompany: ${formData.company}\nEmail: ${formData.email}\nPhone: ${fullPhone}\n\nRequested Products:\n${itemsList}\n\nMessage:\n${formData.message}`;
      const subject = encodeURIComponent(`Quotation Request - ${formData.company || formData.name}`);
      const body = encodeURIComponent(fullMessage);
      const mailtoLink = `mailto:basujojo01@gmail.com?subject=${subject}&body=${body}`;
      
      alert('Note: The server could not be reached. Opening your local mail client as a fallback.');
      window.location.href = mailtoLink;
    } finally {
      setIsSubmitting(false);
    }
  };




  return (
    <div className="min-h-screen bg-bmk-light">
      <div className="bg-bmk-primary text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-display font-bold mb-4">Request a Quote</h1>
          <p className="text-slate-300">Select products and quantities for a formal quotation.</p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 bg-white rounded-sm shadow-sm border border-slate-200">
            <Loader size={48} className="text-bmk-primary animate-spin mb-4" />
            <p className="text-slate-500 font-medium">Fetching latest products...</p>
          </div>
        ) : (
          <AnimatedSection>

        <div className="bg-white p-8 md:p-10 rounded-sm shadow-sm border border-slate-200">
            {showSuccess ? (
              <div className="text-center py-12 px-4">
                <div className="inline-flex items-center justify-center w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full mb-6">
                  <Send size={40} />
                </div>
                <h2 className="text-3xl font-display font-bold text-slate-800 mb-4">Request Sent Successfully!</h2>
                <p className="text-slate-500 mb-8 max-w-md mx-auto">
                  Thank you for your interest. Our sales team has received your quotation request and will get back to you shortly.
                </p>
                <button 
                  onClick={() => setShowSuccess(false)}
                  className="bg-bmk-primary text-white px-8 py-3 rounded-sm font-semibold hover:bg-bmk-primary-dark transition-all"
                >
                  Send Another Request
                </button>
              </div>
            ) : (
              <>
                <h3 className="text-xl font-display font-bold text-bmk-primary mb-8 border-b border-slate-100 pb-4">Quotation Details</h3>
                <form onSubmit={handleSubmit} className="space-y-8">
                  
                  {/* Personal Details Section */}
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">Name *</label>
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
                        <label className="block text-sm font-medium text-slate-700 mb-2">Company Name *</label>
                        <input 
                          type="text" 
                          name="company"
                          required
                          value={formData.company}
                          onChange={handleChange}
                          className="w-full border border-slate-300 rounded-sm px-4 py-3 text-sm focus:outline-none focus:border-bmk-primary focus:ring-1 focus:ring-bmk-primary"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">Email Address *</label>
                        <input 
                          type="email" 
                          name="email"
                          required
                          value={formData.email}
                          onChange={handleChange}
                          className="w-full border border-slate-300 rounded-sm px-4 py-3 text-sm focus:outline-none focus:border-bmk-primary focus:ring-1 focus:ring-bmk-primary"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">Phone Number *</label>
                        <PhoneInput
                          country={'in'}
                          value={formData.phone}
                          onChange={handlePhoneChange}
                          inputProps={{
                            name: 'phone',
                            required: true,
                          }}
                          containerStyle={{ width: '100%' }}
                          inputStyle={{ 
                            width: '100%', 
                            height: '46px',
                            borderRadius: '0.125rem',
                            borderColor: '#cbd5e1'
                          }}
                          buttonStyle={{
                            borderRadius: '0.125rem 0 0 0.125rem',
                            borderColor: '#cbd5e1',
                            backgroundColor: '#f8fafc'
                          }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Product Selection Section */}
                  <div className="bg-slate-50 p-6 rounded-sm border border-slate-200 space-y-4">
                    <h4 className="font-bold text-bmk-primary flex items-center gap-2">
                      <Package size={18} /> Product Selection
                    </h4>
                    
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
                      <div className="md:col-span-7">
                        <label className="block text-xs font-medium text-slate-500 mb-1">Product Name</label>
                        <select
                          value={selectedProductId}
                          onChange={(e) => setSelectedProductId(e.target.value)}
                          className="w-full border border-slate-300 rounded-sm px-3 py-2.5 text-sm focus:outline-none focus:border-bmk-primary"
                        >
                          <option value="">Select a product...</option>
                          {sortedDomains.map(domain => {
                            const domainProducts = PRODUCTS.filter(p => p.domain === domain);
                            if (domainProducts.length === 0) return null;
                            return (
                              <optgroup key={domain} label={domain}>
                                {domainProducts.map(product => (
                                  <option key={product.id} value={product.id}>
                                    {product.name} [{product.id}]
                                  </option>
                                ))}
                              </optgroup>
                            );
                          })}
                          {(() => {
                            const unsorted = PRODUCTS.filter(p => !p.domain || !customDomains.includes(p.domain));
                            if (unsorted.length > 0) {
                              return (
                                <optgroup label="General Products">
                                  {unsorted.map(product => (
                                    <option key={product.id} value={product.id}>
                                      {product.name} [{product.id}]
                                    </option>
                                  ))}
                                </optgroup>
                              );
                            }
                            return null;
                          })()}
                        </select>
                      </div>
                      <div className="md:col-span-3">
                        <label className="block text-xs font-medium text-slate-500 mb-1">Quantity</label>
                        <input 
                          type="number"
                          min="1"
                          value={quantity}
                          onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
                          className="w-full border border-slate-300 rounded-sm px-3 py-2.5 text-sm focus:outline-none focus:border-bmk-primary"
                        />
                      </div>
                      <div className="md:col-span-2">
                        <button
                          type="button"
                          onClick={handleAddItem}
                          disabled={!selectedProductId}
                          className="w-full bg-bmk-primary text-white py-2.5 rounded-sm hover:bg-bmk-primary-dark disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-1 text-sm font-medium transition-colors"
                        >
                          <Plus size={16} /> Add
                        </button>
                      </div>
                    </div>

                    {/* Selected Items List */}
                    {quoteItems.length > 0 && (
                      <div className="mt-4 border rounded-sm overflow-hidden border-slate-200">
                        <table className="w-full text-sm text-left">
                          <thead className="bg-slate-100 text-slate-600 font-medium">
                            <tr>
                              <th className="px-4 py-2">Product Name</th>
                              <th className="px-4 py-2 w-32 text-center">Qty</th>
                              <th className="px-4 py-2 w-16"></th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 bg-white">
                            {quoteItems.map((item) => (
                              <tr key={item.id}>
                                <td className="px-4 py-2 text-bmk-primary font-medium">{item.name}</td>
                                <td className="px-4 py-2 text-center">
                                  <input 
                                    type="number" 
                                    min="1"
                                    value={item.quantity}
                                    onChange={(e) => {
                                      const newQty = parseInt(e.target.value) || 1;
                                      setQuoteItems(prev => prev.map(i => i.id === item.id ? { ...i, quantity: newQty } : i));
                                    }}
                                    className="w-16 border border-slate-200 rounded px-1 py-1 text-center text-xs focus:border-bmk-primary outline-none"
                                  />
                                </td>
                                <td className="px-4 py-2 text-right">
                                  <button
                                    type="button"
                                    onClick={() => handleRemoveItem(item.id)}
                                    className="text-red-400 hover:text-red-600 p-1 transition-colors"
                                  >
                                    <Trash2 size={16} />
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}

                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Additional Specifications / Message</label>
                    <textarea 
                      name="message"
                      rows={4}
                      value={formData.message}
                      onChange={handleChange}
                      className="w-full border border-slate-300 rounded-sm px-4 py-3 text-sm focus:outline-none focus:border-bmk-primary focus:ring-1 focus:ring-bmk-primary"
                      placeholder="Please include any specific technical requirements or customization needs..."
                    ></textarea>
                  </div>

                  <div className="pt-2">
                    <Button type="submit" size="lg" className="w-full px-12" disabled={isSubmitting}>
                      {isSubmitting ? (
                        <><Loader size={18} className="mr-2 animate-spin" /> Sending Request...</>
                      ) : (
                        <><Send size={18} className="mr-2" /> Request Quotation</>
                      )}
                    </Button>
                  </div>
                </form>
              </>
            )}
        </div>
          </AnimatedSection>
        )}
      </div>

    </div>
  );
};

export default RequestQuote;