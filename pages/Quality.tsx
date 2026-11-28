import React from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, CheckCircle, Factory } from 'lucide-react';
import { QUALITY_PROCESS } from '../constants';
import AnimatedSection from '../components/AnimatedSection';

const Quality: React.FC = () => {
  return (
    <div className="min-h-screen bg-white">
       {/* Header */}
       <div className="bg-bmk-primary text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-display font-bold mb-4">Quality & Testing</h1>
          <p className="text-white/90 max-w-3xl text-lg">
            Precision Through Quality Control.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <AnimatedSection>
        <div className="max-w-3xl mb-16">
          <h2 className="text-3xl font-display font-bold text-bmk-primary mb-6">Our Commitment to Excellence</h2>
          <p className="text-slate-600 text-lg leading-relaxed">
            All manufacturing processes at BMK Industries follow stringent quality control and performance testing standards covering both raw materials and finished products. Our testing procedures ensure consistent reliability and superior product performance in critical industrial operations.
          </p>
        </div>
        </AnimatedSection>

        <AnimatedSection delay={0.1}>
        <div className="relative border-l-4 border-bmk-light ml-4 md:ml-0 md:pl-8 space-y-12">
          {QUALITY_PROCESS.map((step, idx) => (
            <motion.div 
              key={idx}
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="relative pl-8 md:pl-0"
            >
              {/* Timeline dot */}
              <div className="absolute -left-3 md:-left-11 top-1 w-6 h-6 rounded-full bg-bmk-primary border-4 border-white shadow-sm flex items-center justify-center">
                 <div className="w-2 h-2 bg-white rounded-full" />
              </div>
              
              <div className="bg-bmk-light p-6 md:p-8 rounded-sm border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex items-center gap-3 mb-3">
                  <span className="text-4xl font-display font-bold text-slate-200">0{idx + 1}</span>
                  <h3 className="text-xl font-display font-bold text-bmk-primary">{step.title}</h3>
                </div>
                <p className="text-slate-600 leading-relaxed pl-12">{step.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
        </AnimatedSection>

        <AnimatedSection delay={0.2}>
        <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-6">
           <div className="p-6 border border-slate-200 rounded-sm text-center">
             <ShieldCheck size={32} className="text-bmk-primary mx-auto mb-4" />
             <h4 className="font-bold text-bmk-primary mb-2">ISO 9001:2015</h4>
             <p className="text-sm text-slate-500">Certified Quality Management System</p>
           </div>
           <div className="p-6 border border-slate-200 rounded-sm text-center">
             <CheckCircle size={32} className="text-bmk-primary mx-auto mb-4" />
             <h4 className="font-bold text-bmk-primary mb-2">NABL Accredited</h4>
             <p className="text-sm text-slate-500">Lab testing facilities for precise calibration</p>
           </div>
           <div className="p-6 border border-slate-200 rounded-sm text-center">
             <Factory size={32} className="text-bmk-primary mx-auto mb-4" />
             <h4 className="font-bold text-bmk-primary mb-2">100% Tested</h4>
             <p className="text-sm text-slate-500">Every unit undergoes pre-dispatch inspection</p>
           </div>
        </div>
        </AnimatedSection>
      </div>
    </div>
  );
};

export default Quality;