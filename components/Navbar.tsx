import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Menu, X, ChevronRight, ChevronDown, Phone, Mail } from 'lucide-react';
import Button from './Button';
import { DOMAIN_STRUCTURE } from '../constants';
import { useProducts } from '../context/ProductContext';

const Navbar: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false); // Mobile menu
  const [showMegaMenu, setShowMegaMenu] = useState(false); // Desktop Mega Menu
  const [scrolled, setScrolled] = useState(false);
  const [logoError, setLogoError] = useState(false);
  const { categories, customDomains } = useProducts();
  const location = useLocation();
  const isHome = location.pathname === '/';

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
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setIsOpen(false);
    setShowMegaMenu(false);
  }, [location]);

  const textColorClass = 'text-bmk-primary';
  const hoverTextClass = 'hover:text-bmk-primary-dark';

  return (
    <header className="sticky top-0 w-full z-50 transition-all duration-300">
      {/* Top Bar */}
      <div className="bg-bmk-dark text-white py-2 text-[10px] sm:text-xs font-medium border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <a href="tel:+918735911233" className="flex items-center gap-1 hover:text-bmk-primary transition-colors">
              <Phone size={12} /> <span>+91 87359 11233</span>
            </a>
            <a href="mailto:sales@bmkindustries.in" className="hidden sm:flex items-center gap-1 hover:text-bmk-primary transition-colors">
              <Mail size={12} /> <span>sales@bmkindustries.in</span>
            </a>
            <span className="hidden sm:block text-white/20">|</span>
            <a href="mailto:info@bmkindustries.in" className="hidden sm:flex items-center gap-1 hover:text-bmk-primary transition-colors">
              <Mail size={12} /> <span>info@bmkindustries.in</span>
            </a>
          </div>
          <div className="hidden sm:block opacity-80">
            Precision Process Instruments. Trusted Worldwide
          </div>
        </div>
      </div>

      <nav
        className={`w-full transition-all duration-300 bg-white ${scrolled
          ? 'shadow-md py-2'
          : 'py-4 border-b border-slate-100'
          }`}
        onMouseLeave={() => setShowMegaMenu(false)}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <Link to="/" className={`flex-shrink-0 flex items-center gap-2 group ${textColorClass}`}>
              {!logoError ? (
                <img
                  src="/images/bmk.webp"
                  alt="BMK Industries"
                  className="h-24 w-auto object-contain"
                  onError={() => setLogoError(true)}
                />
              ) : (
                <div className="flex items-center gap-2">
                  <div className="w-10 h-10 flex items-center justify-center font-display font-bold border-2 border-current text-xl">B</div>
                  <div className="flex flex-col">
                    <span className="font-display font-bold text-lg leading-none tracking-tight">BMK INDUSTRIES</span>
                    <span className="text-[10px] uppercase tracking-wider opacity-80">Precision Engineering</span>
                  </div>
                </div>
              )}
            </Link>

            {/* Desktop Menu */}
            <div className="hidden md:flex items-center space-x-8">
              <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
                <Link to="/" className={`text-sm font-medium uppercase tracking-wide transition-colors ${textColorClass} ${hoverTextClass}`}>Home</Link>
              </motion.div>
              <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                <Link to="/about" className={`text-sm font-medium uppercase tracking-wide transition-colors ${textColorClass} ${hoverTextClass}`}>About</Link>
              </motion.div>

              {/* Products Dropdown Trigger */}
              <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="relative h-16 flex items-center" onMouseEnter={() => setShowMegaMenu(true)}>
                <Link
                  to="/products"
                  className={`text-sm font-medium uppercase tracking-wide transition-colors flex items-center gap-1 ${textColorClass} ${hoverTextClass}`}
                >
                  Products <ChevronDown size={14} />
                </Link>
              </motion.div>

              <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
                <Link to="/industries" className={`text-sm font-medium uppercase tracking-wide transition-colors ${textColorClass} ${hoverTextClass}`}>Industries</Link>
              </motion.div>
              <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}>
                <Link to="/blog" className={`text-sm font-medium uppercase tracking-wide transition-colors ${textColorClass} ${hoverTextClass}`}>Blog</Link>
              </motion.div>
              <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
                <Link to="/contact" className={`text-sm font-medium uppercase tracking-wide transition-colors ${textColorClass} ${hoverTextClass}`}>Contact</Link>
              </motion.div>

              <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.6 }}>
                <Link to="/request-quote">
                  <Button variant="primary" size="sm">
                    Request Quote
                  </Button>
                </Link>
              </motion.div>
            </div>

            {/* Mobile menu button */}
            <div className="md:hidden flex items-center">
              <button
                onClick={() => setIsOpen(!isOpen)}
                className={`p-2 rounded-md ${textColorClass}`}
              >
                {isOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mega Menu (Desktop) */}
        {showMegaMenu && (
          <div
            className="hidden md:block absolute top-full left-0 w-full bg-white shadow-xl border-t border-slate-100 py-10 animate-in fade-in slide-in-from-top-2 duration-200"
            onMouseEnter={() => setShowMegaMenu(true)}
            onMouseLeave={() => setShowMegaMenu(false)}
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="grid grid-cols-5 gap-8">
                {sortedDomains.map((domainName, idx) => (
                  <div key={idx} className="col-span-1">
                    <h4 className="font-display font-bold text-bmk-primary mb-4 border-b border-slate-100 pb-2 text-sm uppercase tracking-wider">{domainName}</h4>
                    <ul className="space-y-2">
                      {/* All Categories are now manageable through state */}
                      {categories.filter(c => c.domain === domainName).map((cat, cIdx) => (
                        <li key={cIdx}>
                          <Link
                            to={`/products?category=${encodeURIComponent(cat.name)}`}
                            className="text-xs font-medium text-slate-600 hover:text-bmk-primary-dark transition-colors flex items-center group"
                            onClick={() => setShowMegaMenu(false)}
                          >
                            <ChevronRight size={10} className="opacity-0 group-hover:opacity-100 -ml-2 mr-1 transition-all text-bmk-primary" />
                            {cat.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
                <div className="bg-bmk-light p-6 rounded-sm flex flex-col justify-center">
                  <h4 className="font-bold text-bmk-primary mb-2 text-sm">Need a Catalogue?</h4>
                  <p className="text-[10px] text-slate-500 mb-4 leading-relaxed">Download our complete technical guide featuring all 12 precision categories.</p>
                  <Link to="/request-quote">
                    <Button variant="secondary" size="sm" className="w-full text-xs">Request Brochure</Button>
                  </Link>
                </div>              </div>
            </div>
          </div>
        )}

        {/* Mobile Menu */}
        {isOpen && (
          <div className="md:hidden bg-white absolute top-full left-0 w-full shadow-lg border-t border-slate-100 max-h-[80vh] overflow-y-auto">
            <div className="px-4 pt-2 pb-6 space-y-2">
              <Link to="/" className="block px-3 py-3 rounded-md text-base font-medium text-bmk-primary hover:bg-slate-50">Home</Link>
              <Link to="/about" className="block px-3 py-3 rounded-md text-base font-medium text-bmk-primary hover:bg-slate-50">About</Link>

              <div className="px-3 py-3">
                <span className="block text-base font-bold text-bmk-primary mb-2">Products</span>
                <div className="pl-4 border-l-2 border-slate-100 space-y-4">
                  {sortedDomains.map((domainName, idx) => (
                    <div key={idx}>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">{domainName}</span>
                      {categories.filter(c => c.domain === domainName).map(cat => (
                        <Link
                          key={cat.name}
                          to={`/products?category=${encodeURIComponent(cat.name)}`}
                          className="block py-1 text-sm text-slate-600"
                        >
                          {cat.name}
                        </Link>
                      ))}
                    </div>
                  ))}
                </div>
              </div>

              <Link to="/industries" className="block px-3 py-3 rounded-md text-base font-medium text-bmk-primary hover:bg-slate-50">Industries</Link>
              <Link to="/blog" className="block px-3 py-3 rounded-md text-base font-medium text-bmk-primary hover:bg-slate-50">Blog</Link>
              <Link to="/contact" className="block px-3 py-3 rounded-md text-base font-medium text-bmk-primary hover:bg-slate-50">Contact</Link>
              <div className="pt-4">
                <Link to="/request-quote">
                  <Button className="w-full">Request Quote</Button>
                </Link>
              </div>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
};

export default Navbar;