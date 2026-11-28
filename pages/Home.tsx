import React from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight, CheckCircle, Factory, ShieldCheck, Globe, Users,
  Drill, Zap, FlaskConical, Activity, Anvil, Pickaxe, Shield, Train, Anchor, Leaf, Star,
  Gauge, Thermometer, Waves, Radio, ToggleLeft, Settings
} from 'lucide-react';
import { Link } from 'react-router-dom';
import Button from '../components/Button';
import HeroSlider from '../components/HeroSlider';
import AnimatedSection from '../components/AnimatedSection';
import { STATS, INDUSTRIES } from '../constants';
import { ProductCategory } from '../types';
import { useProducts } from '../context/ProductContext';
import ProductCarousel from '../components/ProductCarousel';

const Home: React.FC = () => {
  const { products } = useProducts();

  // Group categories for display
  const categories = Object.values(ProductCategory);
  const featuredProducts = products.filter(p => p.featured);

  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'Drill': return Drill;
      case 'Zap': return Zap;
      case 'Factory': return Factory;
      case 'FlaskConical': return FlaskConical;
      case 'Activity': return Activity;
      case 'Anvil': return Anvil;
      case 'Pickaxe': return Pickaxe;
      case 'Shield': return Shield;
      case 'Train': return Train;
      case 'Anchor': return Anchor;
      case 'Leaf': return Leaf;
      default: return Factory;
    }
  };

  const getCategoryIcon = (cat: string) => {
    const lowerCat = cat.toLowerCase();
    if (lowerCat.includes('pressure')) return Gauge;
    if (lowerCat.includes('temperature') || lowerCat.includes('temp')) return Thermometer;
    if (lowerCat.includes('level')) return Waves;
    if (lowerCat.includes('transmitter')) return Radio;
    if (lowerCat.includes('switch')) return ToggleLeft;
    if (lowerCat.includes('valve') || lowerCat.includes('accessory')) return Settings;
    if (lowerCat.includes('electrical')) return Zap;
    return Factory;
  };

  return (
    <div className="flex flex-col w-full">
      {/* Hidden SEO H1 — always readable by Google crawlers */}
      <h1 className="sr-only">Pressure Switch Manufacturer &amp; Flameproof Process Instrumentation Solutions</h1>

      {/* Hero Slider Section */}
      <HeroSlider />

      {/* About Snapshot */}
      <section className="py-20 bg-white">
        <AnimatedSection>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
              <motion.div
                initial={{ opacity: 0, x: -50 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
              >
                <h4 className="text-bmk-primary font-bold text-sm uppercase tracking-widest mb-2">Who We Are</h4>
                <h2 className="text-3xl md:text-4xl font-display font-bold text-bmk-primary mb-6">Industrial Measurement Solutions You Can Trust</h2>
                <div className="text-slate-600 mb-6 space-y-4 leading-relaxed">
                  <p>
                    BMK Industries is a technology-driven organization specializing in industrial instrumentation and automation solutions for process industries worldwide. Supported by highly qualified professionals and strong project management expertise, we deliver reliable and high-quality solutions across domestic and international markets.
                  </p>
                  <p>
                    We specialize in manufacturing and supplying high-quality process instrumentation products designed to deliver precise measurement, safe operation, and long-term durability. Our instruments are built to withstand harsh industrial conditions while maintaining superior accuracy and compliance with international standards.
                  </p>
                </div>

                <p className="font-bold text-bmk-primary mb-3">We help industries:</p>
                <ul className="space-y-2 mb-8">
                  {[
                    "Improve process efficiency",
                    "Reduce downtime",
                    "Enhance operational safety",
                    "Maintain regulatory compliance"
                  ].map((item, idx) => (
                    <li key={idx} className="flex items-center gap-2 text-slate-700">
                      <CheckCircle size={18} className="text-bmk-primary shrink-0" /> {item}
                    </li>
                  ))}
                </ul>
                <Link to="/about">
                  <Button variant="secondary">More About Us</Button>
                </Link>
              </motion.div>
              <div className="relative min-h-[450px] max-w-[690px]">
                <div className="absolute -inset-0 border-0 border-bmk-primary/20 rounded-sm translate-x-4 translate-y-4" />
                <img
                  src="/images/home.png"
                  alt="Engineering Team"
                  className="relative rounded-sm shadow-xl w-full h-full object-cover min-h-[450px]"
                />
              </div>
            </div>
          </div>
        </AnimatedSection>
      </section>

      {/* Featured Products - NEW SECTION */}
      {featuredProducts.length > 0 && (
        <section className="py-20 bg-white border-t border-slate-100">
          <AnimatedSection>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="text-center mb-16">
                <h4 className="text-bmk-primary font-bold text-sm uppercase tracking-widest mb-2">Selected Products</h4>
                <h2 className="text-3xl md:text-4xl font-display font-bold text-bmk-primary mb-4">Featured Technology</h2>
                <p className="text-slate-600 max-w-2xl mx-auto">Highlighting our most in-demand precision instruments tailored for industrial performance.</p>
              </div>

              <ProductCarousel products={featuredProducts} />
            </div>
          </AnimatedSection>
        </section>
      )}

      {/* Our Core Product Range */}
      <section className="py-20 bg-slate-50">
        <AnimatedSection>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h4 className="text-bmk-primary font-bold text-sm uppercase tracking-widest mb-2">Our Core Product Range</h4>
              <h2 className="text-3xl md:text-4xl font-display font-bold text-bmk-primary mb-4">Precision Engineering Solutions</h2>
              <p className="text-slate-600 max-w-2xl mx-auto">Explore our extensive range of high-quality industrial instrumentation products engineered for critical operations.</p>
            </div>

            {/* Row 1: 3 cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
              <AnimatedSection delay={0.1} variant="zoom">
                <div className="bg-white p-8 rounded-sm shadow-sm border border-slate-200 text-center hover:shadow-lg transition-shadow h-full">
                  <div className="w-16 h-16 bg-bmk-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Gauge className="text-bmk-primary" size={32} />
                  </div>
                  <h3 className="font-display font-bold text-lg text-bmk-primary mb-4">Pressure Switches & Gauges</h3>
                  <p className="text-slate-500 text-sm leading-relaxed">High-performance pressure measurement instruments for accurate monitoring in pipelines, reactors, boilers, and hydraulic systems.</p>
                </div>
              </AnimatedSection>

              <AnimatedSection delay={0.2} variant="zoom">
                <div className="bg-white p-8 rounded-sm shadow-sm border border-slate-200 text-center hover:shadow-lg transition-shadow h-full">
                  <div className="w-16 h-16 bg-bmk-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Thermometer className="text-bmk-primary" size={32} />
                  </div>
                  <h3 className="font-display font-bold text-lg text-bmk-primary mb-4">Temperature Gauges & RTD</h3>
                  <p className="text-slate-500 text-sm leading-relaxed">Reliable temperature measurement solutions including RTD (Resistance Temperature Detectors) for precise industrial temperature control.</p>
                </div>
              </AnimatedSection>

              <AnimatedSection delay={0.3} variant="zoom">
                <div className="bg-white p-8 rounded-sm shadow-sm border border-slate-200 text-center hover:shadow-lg transition-shadow h-full">
                  <div className="w-16 h-16 bg-bmk-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Waves className="text-bmk-primary" size={32} />
                  </div>
                  <h3 className="font-display font-bold text-lg text-bmk-primary mb-4">Level Gauges & Switches</h3>
                  <p className="text-slate-500 text-sm leading-relaxed">Advanced level measurement devices for tanks, vessels, and storage systems across liquid and gas applications.</p>
                </div>
              </AnimatedSection>
            </div>

            {/* Row 2: 2 cards centered */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-3xl mx-auto">
              <AnimatedSection delay={0.4} variant="zoom">
                <div className="bg-white p-8 rounded-sm shadow-sm border border-slate-200 text-center hover:shadow-lg transition-shadow h-full">
                  <div className="w-16 h-16 bg-bmk-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Settings className="text-bmk-primary" size={32} />
                  </div>
                  <h3 className="font-display font-bold text-lg text-bmk-primary mb-4">Valve Manifolds</h3>
                  <p className="text-slate-500 text-sm leading-relaxed">Robust 2-way, 3-way, and 5-way valve manifolds designed for safe isolation and pressure control in instrumentation systems.</p>
                </div>
              </AnimatedSection>

              <AnimatedSection delay={0.5} variant="zoom">
                <div className="bg-white p-8 rounded-sm shadow-sm border border-slate-200 text-center hover:shadow-lg transition-shadow h-full">
                  <div className="w-16 h-16 bg-bmk-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Zap className="text-bmk-primary" size={32} />
                  </div>
                  <h3 className="font-display font-bold text-lg text-bmk-primary mb-4">Flameproof Control & Electrical Systems</h3>
                  <p className="text-slate-500 text-sm leading-relaxed">Flameproof products ensure safe operation in hazardous areas, PESO/CCOE approved, including panels, boxes, lights, and fans for reliable industrial performance.</p>
                </div>
              </AnimatedSection>
            </div>
          </div>
        </AnimatedSection>
      </section>

      {/* Product Categories */}
      <section className="py-20 bg-bmk-light">
        <AnimatedSection>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h4 className="text-bmk-primary font-bold text-sm uppercase tracking-widest mb-2">Our Portfolio</h4>
              <h2 className="text-3xl md:text-4xl font-display font-bold text-bmk-primary mb-4">Comprehensive Solutions</h2>
              <p className="text-slate-600 max-w-2xl mx-auto">We provide comprehensive instrumentation and automation solutions designed to meet demanding industrial applications.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {categories.slice(0, 6).map((cat, idx) => {
                const catName = cat as string;
                const CatIcon = getCategoryIcon(catName);
                return (
                  <AnimatedSection key={idx} delay={idx * 0.1} variant="zoom">
                    <Link to={`/products?category=${encodeURIComponent(catName)}`} className="group">
                      <div className="bg-white p-8 rounded-sm shadow-sm hover:shadow-lg transition-all border border-slate-200 h-full flex flex-col items-start">
                        <div className="w-12 h-12 bg-bmk-primary/5 rounded-full flex items-center justify-center mb-6 group-hover:bg-bmk-primary/10 transition-colors">
                          <CatIcon className="text-bmk-primary group-hover:text-bmk-primary-dark transition-colors" size={24} />
                        </div>
                        <h3 className="font-display font-bold text-xl text-bmk-primary mb-3 group-hover:text-bmk-primary-dark transition-colors">{catName}</h3>
                        <p className="text-slate-500 text-sm mb-4">High-performance solutions engineered for reliability in critical applications.</p>
                        <span className="text-bmk-primary text-sm font-medium mt-auto flex items-center">View Products <ArrowRight size={16} className="ml-2 group-hover:translate-x-1 transition-transform" /></span>
                      </div>
                    </Link>
                  </AnimatedSection>
                )
              })}
            </div>

            <div className="text-center mt-12">
              <Link to="/products">
                <Button variant="primary">View Full Catalogue</Button>
              </Link>
            </div>
          </div>
        </AnimatedSection>
      </section>

      {/* Industries Served */}
      <section className="py-20 bg-bmk-primary text-white">
        <AnimatedSection>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row justify-between items-end mb-12">
              <div>
                <h4 className="text-white/80 font-bold text-sm uppercase tracking-widest mb-2">Sectors</h4>
                <h2 className="text-3xl md:text-4xl font-display font-bold">Industries We Empower</h2>
              </div>
              <p className="text-slate-100 max-w-md mt-4 md:mt-0 text-sm">
                Our solutions support critical operations across multiple industrial sectors requiring precision monitoring and automation.
              </p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {INDUSTRIES.map((ind, i) => {
                const Icon = getIcon(ind.icon);
                return (
                  <AnimatedSection key={i} delay={i * 0.05} variant="fade" direction="none">
                    <Link to="/industries" className="bg-white/5 border border-white/10 p-6 flex flex-col items-center justify-center text-center hover:bg-white hover:text-bmk-primary transition-all duration-300 group h-full">
                      <Icon size={32} className="text-slate-300 group-hover:text-bmk-primary mb-3" />
                      <span className="text-sm font-medium text-slate-200 group-hover:text-bmk-primary">{ind.name}</span>
                    </Link>
                  </AnimatedSection>
                );
              })}
            </div>
          </div>
        </AnimatedSection>
      </section>

      {/* Quality & Why Choose */}
      <section className="py-24 bg-white">
        <AnimatedSection>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
              {/* Quality */}
              <div>
                <h4 className="text-bmk-primary font-bold text-sm uppercase tracking-widest mb-2">Quality Assurance</h4>
                <h2 className="text-3xl font-display font-bold text-bmk-primary mb-6">Quality Built Into Every Product</h2>
                <ul className="space-y-4">
                  {[
                    "Raw Material Quality Testing",
                    "Manual 5-Point Calibration Checking",
                    "Product Quality Assurance",
                    "Technical Assistance Support",
                    "Thermowell Design Support",
                    "Genuine Product Verification"
                  ].map((item, i) => (
                    <li key={i} className="flex items-center gap-3">
                      <CheckCircle size={20} className="text-bmk-primary shrink-0" />
                      <span className="text-slate-700 font-medium">{item}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-8">
                  <Link to="/quality">
                    <Button variant="outline">Our Quality Process</Button>
                  </Link>
                </div>
              </div>

              {/* Why Choose */}
              <div className="bg-bmk-light p-8 md:p-10 rounded-sm border border-slate-200">
                <h3 className="text-2xl font-display font-bold text-bmk-primary mb-6">Why Choose BMK Industries?</h3>
                <div className="space-y-6">
                  <div className="flex gap-4">
                    <div className="w-10 h-10 rounded-full bg-bmk-primary flex items-center justify-center shrink-0">
                      <ShieldCheck className="text-white" size={20} />
                    </div>
                    <div>
                      <h5 className="font-bold text-bmk-primary">Technology-Driven Manufacturing</h5>
                      <p className="text-sm text-slate-600 mt-1">Utilizing advanced CNC machining and automated testing.</p>
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <div className="w-10 h-10 rounded-full bg-bmk-primary flex items-center justify-center shrink-0">
                      <Globe className="text-white" size={20} />
                    </div>
                    <div>
                      <h5 className="font-bold text-bmk-primary">Global Supply Capability</h5>
                      <p className="text-sm text-slate-600 mt-1">Efficient logistics network serving international markets.</p>
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <div className="w-10 h-10 rounded-full bg-bmk-primary flex items-center justify-center shrink-0">
                      <Users className="text-white" size={20} />
                    </div>
                    <div>
                      <h5 className="font-bold text-bmk-primary">Strong Technical Support</h5>
                      <p className="text-sm text-slate-600 mt-1">Expert team available for consultation and troubleshooting.</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </AnimatedSection>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-bmk-dark relative overflow-hidden">
        <div className="absolute right-0 top-0 h-full w-1/2 bg-bmk-primary skew-x-12 translate-x-20 z-0 opacity-20" />
        <AnimatedSection>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
            <h2 className="text-3xl md:text-4xl font-display font-bold text-white mb-6">Looking for Reliable Instrumentation Solutions?</h2>
            <p className="text-slate-400 text-lg mb-8 max-w-2xl mx-auto">
              Partner with BMK Industries for precision-engineered products designed to perform in demanding industrial environments.
            </p>
            <Link to="/request-quote">
              <Button size="lg" variant="primary">Request Technical Consultation</Button>
            </Link>
          </div>
        </AnimatedSection>
      </section>
    </div>
  );
};

export default Home;