import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle, Target, Award, Wrench, ShieldCheck, Factory, Globe, LayoutGrid } from 'lucide-react';
import AnimatedSection from '../components/AnimatedSection';

const About: React.FC = () => {
  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <div className="bg-bmk-primary text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-5xl font-display font-bold mb-6"
          >
            About BMK Industries
          </motion.h1>
          <p className="text-white/90 text-lg max-w-4xl mx-auto leading-relaxed">
            BMK Industries is a trusted manufacturer and supplier of process instrumentation products specializing in Pressure, Temperature, and Level Measurement Solutions for industrial applications.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">

        {/* Company Overview & Intro */}
        <AnimatedSection>
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-12 items-center mb-24">
            <div className="lg:col-span-3">
              <h2 className="text-3xl font-display font-bold text-bmk-primary mb-6">Company Overview</h2>
              <div className="text-slate-600 space-y-4 leading-relaxed">
                <p>
                  BMK Industries is a technology-driven industrial instrumentation and automation company specializing in high-performance process measurement and control solutions for industries worldwide.
                </p>
                <div>
                  <p className="mb-2"><strong>Our Product Range Includes:</strong></p>
                  
                  <div className="mb-4">
                    <p className="text-bmk-primary font-bold text-sm mb-2">INSTRUMENTATION RANGE —</p>
                    <ul className="list-disc pl-5 space-y-1 text-sm">
                      <li>Pressure Gauges & Switches (Weatherproof / Flameproof)</li>
                      <li>Temperature Gauges & Switches</li>
                      <li>Level Gauges & Switches</li>
                      <li>Thermowells, Manifolds & Instrument Accessories</li>
                    </ul>
                  </div>

                  <div className="mb-4">
                    <p className="text-bmk-primary font-bold text-sm mb-2">FLAMEPROOF PRODUCTS RANGE —</p>
                    <ul className="list-disc pl-5 space-y-1 text-sm">
                      <li>Junction Box / Control Panel</li>
                      <li>Flameproof Lights / Hooters, Fans and more</li>
                    </ul>
                  </div>
                </div>
                <p>
                  Our solutions support critical operations across industries such as Oil & Gas, Chemical, Petrochemical, Power Generation, Water & Wastewater Treatment, Pharmaceuticals, and Manufacturing.
                </p>
                <p className="pt-4 border-t border-slate-100">
                  With a strong focus on precision engineering and quality manufacturing, we provide instruments that ensure accurate monitoring, process stability, and operational safety across critical industries.
                </p>
              </div>
            </div>

            <div className="relative lg:col-span-2">
              <div className="absolute inset-0 border-2 border-bmk-primary/10 rounded-sm translate-x-4 translate-y-4 -z-10" />
              <img
                src="/images/about.png"
                alt="BMK Industries Facility"
                className="relative rounded-sm shadow-xl w-full h-auto object-contain max-h-[600px]"
              />
            </div>
          </div>
        </AnimatedSection>


        {/* Portfolio */}
        <AnimatedSection>
          <div className="mb-24 bg-bmk-light p-10 rounded-sm border border-slate-200">
            <div className="text-center max-w-4xl mx-auto mb-10">
              <div className="flex justify-center mb-4">
                <LayoutGrid size={40} className="text-bmk-primary" />
              </div>
              <h2 className="text-3xl font-display font-bold text-bmk-primary mb-6">Comprehensive Process Instrumentation Portfolio</h2>
              <p className="text-slate-600 mb-8 text-lg">
                BMK Industries offers a complete range of industrial measurement instruments and automation components, including:
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-left max-w-4xl mx-auto">
                {[
                  "Industrial Pressure Gauges & Pressure Switches",
                  "Temperature Gauges & RTD Sensors",
                  "Level Gauges & Level Switches",
                  "2-Way, 3-Way & 5-Way Valve Manifolds",
                  "Measuring Instruments & Transmitters",
                  "Instrumentation Valves & Fittings",
                  "Automation Panels & Control Components"
                ].map((item, idx) => (
                  <AnimatedSection key={idx} delay={idx * 0.05} variant="fade" direction="right">
                    <div className="flex items-center gap-3 text-slate-700 bg-white p-4 border border-slate-100 shadow-sm rounded-sm h-full">
                      <CheckCircle size={20} className="text-bmk-primary shrink-0" /> <span className="font-medium">{item}</span>
                    </div>
                  </AnimatedSection>
                ))}
              </div>
              <p className="text-slate-700 mt-10 font-medium">
                Our products are engineered to deliver accurate measurement, process stability, operational safety, and long-term durability even in demanding industrial environments.
              </p>
            </div>
          </div>
        </AnimatedSection>

        {/* Engineering Excellence & Quality */}
        <AnimatedSection>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-24">
            <div>
              <h2 className="text-2xl font-display font-bold text-bmk-primary mb-6 flex items-center gap-3">
                <Factory className="text-bmk-primary" /> Engineering Excellence & Project Expertise
              </h2>
              <p className="text-slate-600 mb-6 leading-relaxed">
                Supported by a team of highly qualified engineers more than 30+ years of experience and strong project management expertise, BMK Industries delivers customized industrial automation and instrumentation solutions for both domestic and international markets.
              </p>
              <p className="text-slate-700 mb-4 font-bold">We combine:</p>
              <ul className="space-y-3 mb-6">
                {[
                  "Advanced engineering design",
                  "Precision manufacturing processes",
                  "Strict quality control systems",
                  "Application-based technical consultation"
                ].map((item, i) => (
                  <li key={i} className="flex items-center gap-3 text-slate-600">
                    <span className="w-2 h-2 bg-bmk-primary rounded-full shrink-0" /> {item}
                  </li>
                ))}
              </ul>
              <p className="text-slate-600 leading-relaxed font-medium">
                This integrated approach ensures every instrument meets global performance standards and client-specific operational requirements.
              </p>
            </div>

            <div>
              <h2 className="text-2xl font-display font-bold text-bmk-primary mb-6 flex items-center gap-3">
                <ShieldCheck className="text-bmk-primary" /> Commitment to Quality & Innovation
              </h2>
              <div className="text-slate-600 space-y-4 leading-relaxed mb-6">
                <p>
                  At BMK Industries, quality is the foundation of our operations. Our commitment to innovation, craftsmanship, and stringent quality standards has established us as a reliable partner in the process control and instrumentation industry.
                </p>
                <p className="font-bold text-slate-700">We ensure & focus on:</p>
                <ul className="space-y-3 mt-2 mb-6">
                  <li className="flex items-start gap-3"><CheckCircle size={20} className="text-bmk-primary shrink-0 mt-0.5" /> <span>Strict quality control standards & high-accuracy measurement solutions</span></li>
                  <li className="flex items-start gap-3"><CheckCircle size={20} className="text-bmk-primary shrink-0 mt-0.5" /> <span>Durable materials suitable for harsh industrial conditions and precision calibration</span></li>
                  <li className="flex items-start gap-3"><CheckCircle size={20} className="text-bmk-primary shrink-0 mt-0.5" /> <span>Compliance with industrial performance requirements</span></li>
                  <li className="flex items-start gap-3"><CheckCircle size={20} className="text-bmk-primary shrink-0 mt-0.5" /> <span>Timely/On-time project delivery and responsive, customer-centric technical support</span></li>
                </ul>
                <p>
                  Our commitment to engineering excellence allows us to provide dependable solutions for complex industrial measurement challenges.
                </p>
              </div>
            </div>
          </div>
        </AnimatedSection>

        {/* Why Choose Us */}
        <AnimatedSection>
          <div className="bg-bmk-primary text-white p-10 lg:p-16 rounded-sm text-center relative overflow-hidden">
            <div className="absolute right-0 top-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3" />
            <div className="absolute left-0 bottom-0 w-64 h-64 bg-black/10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/3" />

            <div className="relative z-10">
              <Target size={48} className="text-white mx-auto mb-6 opacity-90" />
              <h2 className="text-3xl font-display font-bold mb-6">Why BMK Industries?</h2>
              <p className="text-white/90 mb-10 max-w-3xl mx-auto text-lg">
                As a growing leader in industrial instrumentation manufacturing, we stand out through:
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-w-5xl mx-auto mb-12 text-left">
                {[
                  "Precision-Engineered Instruments",
                  "Technology-driven product development",
                  "Durable & Industrial-Grade Materials",
                  "Custom-engineered process solutions available",
                  "Fast Delivery & Technical Support",
                  "Competitive pricing for Bulk Orders with uncompromised quality",
                  "Strong domestic and international supply capabilities",
                  "Expertise in pressure, temperature, and level measurement systems"
                ].map((reason, idx) => (
                  <div key={idx} className="bg-white/10 p-4 rounded-sm border border-white/20 flex items-start gap-3 hover:bg-white/20 transition-colors">
                    <CheckCircle size={20} className="text-white shrink-0 mt-0.5" />
                    <span className="text-white font-medium text-sm">{reason}</span>
                  </div>
                ))}
              </div>

              <div className="bg-black/20 p-8 rounded-sm max-w-4xl mx-auto border border-white/10">
                <h3 className="text-xl font-bold mb-3 flex items-center justify-center gap-2">
                  <Globe size={24} /> Our Mission
                </h3>
                <p className="text-white/90 font-medium italic text-lg leading-relaxed">
                  "To empower industries with reliable process control instruments that enhance efficiency, reduce downtime, and ensure safety compliance."
                </p>
              </div>
            </div>
          </div>
        </AnimatedSection>

      </div>
    </div>
  );
};

export default About;