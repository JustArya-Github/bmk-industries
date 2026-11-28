import React from 'react';
import { motion } from 'framer-motion';
import { INDUSTRIES } from '../constants';
import { 
  Factory, Drill, Zap, FlaskConical, Activity, Anvil, Pickaxe, Shield, Train, Anchor, Leaf 
} from 'lucide-react';
import { Link } from 'react-router-dom';
import Button from '../components/Button';
import AnimatedSection from '../components/AnimatedSection';

const Industries: React.FC = () => {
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

  return (
    <div className="min-h-screen bg-bmk-light">
      {/* Header */}
      <div className="bg-bmk-primary text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-display font-bold mb-4">Industries Served</h1>
          <p className="text-white/90 max-w-3xl text-lg">
            BMK Industries supports diverse industries where accuracy, safety, and automation are essential to operational success.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <AnimatedSection>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {INDUSTRIES.map((ind, idx) => {
            const Icon = getIcon(ind.icon);
            return (
              <motion.div 
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
                className="bg-white p-8 rounded-sm shadow-sm hover:shadow-lg transition-all border-b-4 border-transparent hover:border-bmk-primary"
              >
                <div className="w-12 h-12 bg-bmk-light rounded-full flex items-center justify-center mb-6">
                  <Icon className="text-bmk-primary" size={24} />
                </div>
                <h3 className="text-xl font-display font-bold text-bmk-primary mb-3">{ind.name}</h3>
                <p className="text-slate-600 text-sm leading-relaxed mb-4">
                  Instrumentation solutions designed for harsh environments and critical pressure monitoring applications within the {ind.name.toLowerCase()} sector.
                </p>
                <Link to="/products" className="text-bmk-primary text-sm font-medium hover:text-bmk-primary-dark transition-colors">
                  View Related Products →
                </Link>
              </motion.div>
            );
          })}
        </div>
        </AnimatedSection>

        <AnimatedSection delay={0.2}>
        <div className="mt-16 text-center bg-white p-12 rounded-sm border border-slate-200">
          <h3 className="text-2xl font-display font-bold text-bmk-primary mb-4">Don't see your industry?</h3>
          <p className="text-slate-600 mb-8 max-w-2xl mx-auto">
            Our engineering team can customize solutions for virtually any process application. Contact us to discuss your specific requirements.
          </p>
          <Link to="/contact">
            <Button variant="primary">Contact Our Engineers</Button>
          </Link>
        </div>
        </AnimatedSection>
      </div>
    </div>
  );
};

export default Industries;