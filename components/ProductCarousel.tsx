import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Product } from '../types';
import Button from './Button';

interface ProductCarouselProps {
  products: Product[];
}

const ProductCarousel: React.FC<ProductCarouselProps> = ({ products }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [visibleItems, setVisibleItems] = useState(3);
  const [windowWidth, setWindowWidth] = useState(typeof window !== 'undefined' ? window.innerWidth : 1200);

  useEffect(() => {
    const handleResize = () => {
      setWindowWidth(window.innerWidth);
      if (window.innerWidth < 640) {
        setVisibleItems(1);
      } else if (window.innerWidth < 1024) {
        setVisibleItems(2);
      } else {
        setVisibleItems(3);
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const maxIndex = Math.max(0, products.length - visibleItems);

  const next = useCallback(() => {
    setCurrentIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
  }, [maxIndex]);

  const prev = useCallback(() => {
    setCurrentIndex((prev) => (prev <= 0 ? maxIndex : prev - 1));
  }, [maxIndex]);

  useEffect(() => {
    const timer = setInterval(next, 5000);
    return () => clearInterval(timer);
  }, [next]);

  if (products.length === 0) return null;

  return (
    <div className="relative group">
      <div className="overflow-hidden">
        <motion.div
          className="flex gap-8"
          animate={{
            x: `calc(-${currentIndex * (100 / visibleItems)}% - ${currentIndex * (32 / visibleItems)}px)`
          }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
        >
          {products.map((product) => (
            <div 
              key={product.id} 
              className="flex-shrink-0"
              style={{ width: `calc((100% - ${(visibleItems - 1) * 32}px) / ${visibleItems})` }}
            >
              <div className="group/card border border-slate-200 rounded-sm overflow-hidden hover:shadow-xl transition-all duration-300 bg-white flex flex-col h-full">
                <div className="relative h-64 bg-slate-50 overflow-hidden">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-contain p-6 group-hover/card:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-4 right-4 bg-bmk-primary text-white text-xs font-bold px-2 py-1 flex items-center gap-1 rounded-sm shadow-sm">
                    <Star size={12} fill="currentColor" /> Featured
                  </div>
                </div>
                <div className="p-6 flex-1 flex flex-col">
                  <div className="text-xs text-bmk-primary font-bold uppercase mb-2">
                    {product.category.toString().split(' ')[0]}
                  </div>
                  <Link to={`/products/${product.id}`}>
                    <h3 className="text-xl font-display font-bold text-bmk-primary mb-3 group-hover/card:text-bmk-primary-dark transition-colors line-clamp-1">
                      {product.name}
                    </h3>
                  </Link>
                  <p className="text-slate-500 text-sm mb-6 line-clamp-2">
                    {product.description}
                  </p>
                  <div className="mt-auto pt-6 border-t border-slate-100 flex justify-between items-center">
                    <Link to={`/products/${product.id}`} className="text-bmk-primary font-medium text-sm flex items-center group-hover/card:underline">
                      View Details
                    </Link>
                    <Link to={`/request-quote?product=${product.id}`}>
                      <Button size="sm" variant="outline">Quote</Button>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </motion.div>
      </div>

      {/* Controls */}
      <button
        onClick={prev}
        className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 lg:-translate-x-12 p-3 rounded-full bg-white shadow-lg border border-slate-100 text-bmk-primary hover:bg-bmk-primary hover:text-white transition-all z-10 opacity-0 group-hover:opacity-100 disabled:opacity-0"
      >
        <ChevronLeft size={24} />
      </button>
      <button
        onClick={next}
        className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 lg:translate-x-12 p-3 rounded-full bg-white shadow-lg border border-slate-100 text-bmk-primary hover:bg-bmk-primary hover:text-white transition-all z-10 opacity-0 group-hover:opacity-100 disabled:opacity-0"
      >
        <ChevronRight size={24} />
      </button>

      {/* Dots */}
      <div className="flex justify-center gap-2 mt-8">
        {Array.from({ length: maxIndex + 1 }).map((_, idx) => (
          <button
            key={idx}
            onClick={() => setCurrentIndex(idx)}
            className={`h-1.5 rounded-full transition-all duration-300 ${
              idx === currentIndex ? 'w-8 bg-bmk-primary' : 'w-2 bg-slate-300 hover:bg-slate-400'
            }`}
          />
        ))}
      </div>
    </div>
  );
};

export default ProductCarousel;
