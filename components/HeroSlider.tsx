import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import Button from './Button';

const SLIDES = [
  {
    id: 1,
    headline: "Pressure Switch Manufacturer & Flameproof Process Instrumentation Solutions",
    subheadline: "Delivering Reliable Pressure Monitoring, Process Control & Hazardous Area Instrumentation",
    description: "BMK Industries is a leading Pressure Switch and Flameproof Instrumentation Manufacturer in India — serving Oil & Gas, Chemical, Petrochemical, Pharma, Power, and Process Industries worldwide.",
    cta: "View Products",
    link: "/products",
    image: "/images/slider-1.avif",
    alt: "Industrial Plant"
  },
  {
    id: 2,
    headline: "Accuracy You Can Trust",
    subheadline: "Pressure & Temperature Monitoring Solutions",
    description: "Designed for demanding environments, our instruments deliver precise monitoring and operational reliability.",
    cta: "Explore Solutions",
    link: "/products",
    image: "/images/slider-2.avif",
    alt: "Pressure Gauge Installation"
  },
  {
    id: 3,
    headline: "Serving Critical Industries Worldwide",
    subheadline: "Engineered for Diverse Applications",
    description: "From oil & gas to pharmaceuticals, our solutions help industries maintain safety and process efficiency.",
    cta: "View Industries",
    link: "/industries",
    image: "/images/slider-3.avif",
    alt: "Diverse Industries"
  },
  {
    id: 4,
    headline: "Engineered for Performance & Reliability",
    subheadline: "Quality Built Into Every Instrument",
    description: "Strict testing and engineering excellence ensure long service life and dependable measurement accuracy.",
    cta: "Contact Experts",
    link: "/contact",
    image: "/images/slider-4.avif",
    alt: "Quality Testing"
  },
  {
    id: 5,
    headline: "Global Reach, Local Support",
    subheadline: "Serving Clients Across Continents",
    description: "With a robust distribution network, we ensure timely delivery and support wherever your operations are located.",
    cta: "Contact Us",
    link: "/contact",
    image: "/images/slider-5.avif",
    alt: "Global Reach"
  },
  {
    id: 6,
    headline: "Innovation in Automation",
    subheadline: "Future-Ready Industrial Solutions",
    description: "Integrating advanced technology with traditional engineering to deliver smart, efficient, and connected instrumentation.",
    cta: "Learn More",
    link: "/about",
    image: "/images/slider-7.avif",
    alt: "Innovation"
  }
];

const HeroSlider: React.FC = () => {
  const [current, setCurrent] = useState(0);
  const [direction, setDirection] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      nextSlide();
    }, 6000);
    return () => clearInterval(timer);
  }, [current]);

  const nextSlide = () => {
    setDirection(1);
    setCurrent((prev) => (prev === SLIDES.length - 1 ? 0 : prev + 1));
  };

  const prevSlide = () => {
    setDirection(-1);
    setCurrent((prev) => (prev === 0 ? SLIDES.length - 1 : prev - 1));
  };

  const variants = {
    enter: (direction: number) => ({
      x: direction > 0 ? 1000 : -1000,
      opacity: 0,
    }),
    center: {
      zIndex: 1,
      x: 0,
      opacity: 1,
    },
    exit: (direction: number) => ({
      zIndex: 0,
      x: direction < 0 ? 1000 : -1000,
      opacity: 0,
    })
  };

  return (
    <section className="relative h-[100dvh] w-full overflow-hidden bg-bmk-dark">
      <AnimatePresence initial={false} custom={direction}>
        <motion.div
          key={current}
          custom={direction}
          variants={variants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{
            x: { type: "spring", stiffness: 300, damping: 30 },
            opacity: { duration: 0.5 },
          }}
          className="absolute inset-0 w-full h-full"
        >
          {/* Background Image */}
          <div className="absolute inset-0">
            <img
              src={SLIDES[current].image}
              alt={SLIDES[current].alt}
              className="w-full h-full object-cover"
            />
            {/* Removed global overlays */}
          </div>

          {/* Content */}
          <div className="relative z-10 h-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col justify-center">
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.8 }}
              className="max-w-3xl bg-black/40 p-6 sm:p-8 md:p-12 rounded-sm backdrop-blur-sm border-l-4 border-bmk-primary"
            >
              <div className="inline-block bg-bmk-primary px-3 py-1 mb-4 sm:mb-6">
                <span className="text-white text-[10px] sm:text-xs font-bold uppercase tracking-[0.2em]">
                  {SLIDES[current].subheadline}
                </span>
              </div>
              <h1 className="text-3xl sm:text-4xl md:text-6xl font-display font-bold text-white mb-4 sm:mb-6 leading-tight drop-shadow-md">
                {SLIDES[current].headline}
              </h1>
              <p className="text-base sm:text-lg md:text-xl text-white mb-6 sm:mb-10 max-w-2xl font-light leading-relaxed drop-shadow-sm">
                {SLIDES[current].description}
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link to={SLIDES[current].link}>
                  <Button size="lg" className="w-full sm:w-auto shadow-lg shadow-bmk-primary/20 bg-bmk-primary hover:bg-bmk-primary-dark border-none text-white">
                    {SLIDES[current].cta} <ArrowRight className="ml-2" size={20} />
                  </Button>
                </Link>
              </div>
            </motion.div>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Navigation Controls */}
      <div className="absolute bottom-4 right-4 sm:bottom-10 sm:right-10 z-20 flex gap-2 sm:gap-4">
        <button
          onClick={prevSlide}
          className="p-2 sm:p-3 rounded-full border border-white/20 bg-black/20 text-white hover:bg-bmk-primary hover:border-bmk-primary transition-all backdrop-blur-sm"
        >
          <ChevronLeft size={20} className="sm:w-6 sm:h-6" />
        </button>
        <button
          onClick={nextSlide}
          className="p-2 sm:p-3 rounded-full border border-white/20 bg-black/20 text-white hover:bg-bmk-primary hover:border-bmk-primary transition-all backdrop-blur-sm"
        >
          <ChevronRight size={20} className="sm:w-6 sm:h-6" />
        </button>
      </div>

      {/* Slide Indicators */}
      <div className="absolute bottom-4 sm:bottom-10 left-1/2 -translate-x-1/2 z-20 flex gap-2 sm:gap-3">
        {SLIDES.map((_, idx) => (
          <button
            key={idx}
            onClick={() => {
              setDirection(idx > current ? 1 : -1);
              setCurrent(idx);
            }}
            className={`h-1 rounded-full transition-all duration-300 ${idx === current ? 'w-8 bg-bmk-primary' : 'w-2 bg-white/50 hover:bg-white'
              }`}
          />
        ))}
      </div>
    </section>
  );
};

export default HeroSlider;
