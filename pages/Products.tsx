import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Filter, ChevronRight, Download, Search, Briefcase, X } from 'lucide-react';
import { useLocation, Link } from 'react-router-dom';
import Button from '../components/Button';
import { DOMAIN_STRUCTURE } from '../constants';
import { useProducts } from '../context/ProductContext';
import AnimatedSection from '../components/AnimatedSection';

const Products: React.FC = () => {
  const { products: PRODUCTS, categories, customDomains } = useProducts();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const location = useLocation();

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

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const cat = params.get('category');
    if (cat) {
      setSelectedCategory(cat);
    }
  }, [location]);

  // Combined Filter Logic: Category + Search
  const filteredProducts = PRODUCTS.filter(product => {
    // 1. Check Category
    const matchesCategory = selectedCategory === 'All' || product.category === selectedCategory;
    
    // 2. Check Search (Name, Description, Category, Specs)
    const query = searchQuery.toLowerCase();
    const matchesSearch = 
      product.name.toLowerCase().includes(query) ||
      product.description.toLowerCase().includes(query) ||
      product.category.toLowerCase().includes(query) ||
      product.specs.some(s => s.toLowerCase().includes(query));

    return matchesCategory && matchesSearch;
  }).sort((a, b) => {
    const aName = a.name.toLowerCase();
    const bName = b.name.toLowerCase();
    
    const aIsSwitch = aName.includes('switch');
    const bIsSwitch = bName.includes('switch');
    
    const aIsTransmitter = aName.includes('transmitter');
    const bIsTransmitter = bName.includes('transmitter');

    // Switches appear first
    if (aIsSwitch && !bIsSwitch) return -1;
    if (!aIsSwitch && bIsSwitch) return 1;

    // Transmitters appear last
    if (aIsTransmitter && !bIsTransmitter) return 1;
    if (!aIsTransmitter && bIsTransmitter) return -1;

    return 0;
  });

  return (
    <div className="min-h-screen bg-bmk-light">
      {/* Header */}
      <div className="bg-bmk-primary text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-display font-bold mb-4">Product Catalogue</h1>
          <p className="text-white/90 max-w-2xl">
            High-performance industrial instrumentation and automation solutions engineered for precision, reliability, and safety in critical applications.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col lg:flex-row gap-8">
          
          {/* Sidebar Filters - Hierarchical */}
          <div className="w-full lg:w-72 flex-shrink-0">
            <div className="bg-white p-6 rounded-sm shadow-sm border border-slate-200 sticky top-24">
              <div className="flex items-center gap-2 mb-6 text-bmk-primary font-bold border-b border-slate-100 pb-2">
                <Filter size={20} />
                <span>Browse by Domain</span>
              </div>
              
              <div className="space-y-6">
                <button
                  onClick={() => { setSelectedCategory('All'); setSearchQuery(''); }}
                  className={`w-full text-left text-sm font-bold ${selectedCategory === 'All' ? 'text-bmk-primary' : 'text-slate-600'}`}
                >
                  View All Products
                </button>

                {sortedDomains.map((domainName, dIdx) => (
                  <div key={dIdx}>
                    <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">{domainName}</h4>
                    <ul className="space-y-1">
                      {/* All Categories are now manageable through state */}
                      {categories.filter(c => c.domain === domainName).map((cat) => (
                        <li key={cat.name}>
                          <button
                            onClick={() => setSelectedCategory(cat.name)}
                            className={`w-full text-left px-3 py-2 rounded-sm text-xs transition-colors flex justify-between items-center ${
                              selectedCategory === cat.name 
                                ? 'bg-bmk-primary text-white font-medium' 
                                : 'text-slate-600 hover:bg-slate-100'
                            }`}
                          >
                            <span className="truncate pr-2">{cat.name}</span>
                            {selectedCategory === cat.name && <ChevronRight size={12} className="flex-shrink-0" />}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}

              </div>
              
              <div className="mt-8 pt-6 border-t border-slate-100">
                <div className="bg-bmk-light p-4 rounded-sm border border-slate-200">
                  <h4 className="font-bold text-sm text-bmk-primary mb-2">Technical Support</h4>
                  <p className="text-[10px] text-slate-500 mb-3 leading-relaxed">Need help with model selection or sizing? Speak to our engineers.</p>
                  <Link to="/contact">
                    <Button variant="outline" size="sm" className="w-full text-[10px] bg-white">Contact Experts</Button>
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Product Grid */}
          <div className="flex-1">
            <div className="mb-6 flex flex-col sm:flex-row justify-between items-center gap-4">
              <div className="text-slate-500 text-sm">
                Showing <span className="font-bold text-bmk-primary">{filteredProducts.length}</span> results 
                {selectedCategory !== 'All' && <span> in <span className="font-bold">{selectedCategory}</span></span>}
              </div>
              
              {/* Search Bar */}
              <div className="relative w-full sm:w-72">
                <input 
                  type="text" 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search products, specs, categories..." 
                  className="w-full pl-9 pr-8 py-2 border border-slate-300 rounded-sm text-sm focus:outline-none focus:border-bmk-primary shadow-sm"
                />
                <Search size={16} className="absolute left-3 top-2.5 text-slate-400" />
                {searchQuery && (
                  <button 
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2 top-2 text-slate-400 hover:text-slate-600"
                  >
                    <X size={16} />
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredProducts.map((product) => (
                <motion.div 
                  key={product.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="bg-white rounded-sm border border-slate-200 shadow-sm hover:shadow-lg transition-shadow overflow-hidden flex flex-col h-full"
                >
                  <div className="flex flex-col h-full">
                    <Link to={`/products/${product.id}`} className="block w-full h-56 bg-white relative border-b border-slate-100 group">
                       <img 
                         src={product.image} 
                         alt={product.name}
                         className="w-full h-full object-contain p-4 group-hover:scale-105 transition-transform duration-300"
                       />
                       <div className="absolute top-0 left-0 bg-bmk-primary text-white text-[10px] font-bold px-3 py-1 uppercase tracking-wider">
                         {product.category}
                       </div>
                    </Link>
                    <div className="p-6 flex-1 flex flex-col">
                      <div className="text-[10px] text-slate-400 uppercase font-bold mb-1">{product.domain}</div>
                      <Link to={`/products/${product.id}`}>
                        <h3 className="font-display font-bold text-lg text-bmk-primary mb-2 leading-tight hover:text-bmk-primary-dark transition-colors">{product.name}</h3>
                      </Link>
                      <p className="text-slate-600 text-sm mb-4 line-clamp-2 flex-1">{product.description}</p>
                      
                      <div className="space-y-4 mt-4">
                        <div className="flex flex-wrap gap-2">
                          {product.specs.slice(0, 3).map((spec, i) => (
                            <span key={i} className="text-[10px] bg-bmk-light text-slate-600 px-2 py-1 rounded-sm border border-slate-200">
                              {spec}
                            </span>
                          ))}
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                           <Link to={`/products/${product.id}`}>
                             <Button size="sm" className="w-full text-xs">View Details</Button>
                           </Link>
                           <Link to="/request-quote">
                             <Button variant="outline" size="sm" className="w-full text-xs">Request Quote</Button>
                           </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
            
            {filteredProducts.length === 0 && (
              <div className="text-center py-20 bg-white rounded-sm border border-slate-200 border-dashed">
                <p className="text-slate-500 mb-4">No products found matching your criteria.</p>
                <div className="flex justify-center gap-4">
                  <Button 
                    variant="ghost" 
                    onClick={() => setSearchQuery('')} 
                    className={!searchQuery ? 'hidden' : ''}
                  >
                    Clear Search
                  </Button>
                  <Button 
                    variant="ghost" 
                    onClick={() => { setSelectedCategory('All'); setSearchQuery(''); }}
                  >
                    View All Products
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Products;