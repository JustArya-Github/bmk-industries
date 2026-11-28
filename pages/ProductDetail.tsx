import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  ChevronRight, Download, Mail, FileText, Settings, Layers, Star
} from 'lucide-react';
import Button from '../components/Button';
import { useProducts } from '../context/ProductContext';

const ProductDetail: React.FC = () => {
  const { products: PRODUCTS, settings, isLoading } = useProducts();
  const { id } = useParams<{ id: string }>();
  const product = PRODUCTS.find(p => p.id === id);
  const [activeTab, setActiveTab] = useState<'overview' | 'specs' | 'downloads'>('overview');

  useEffect(() => {
    window.scrollTo(0, 0);
    setActiveTab('overview');
  }, [id]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-bmk-light">
        <div className="bg-white border-b border-slate-200 py-4">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="h-4 w-64 bg-slate-200 animate-pulse rounded" />
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="flex flex-col lg:flex-row gap-12">
            <div className="flex-1 space-y-6">
              <div className="bg-white rounded-sm shadow-sm border border-slate-200 p-8">
                <div className="flex flex-col md:flex-row gap-8">
                  <div className="w-full md:w-2/5 h-64 bg-slate-100 animate-pulse rounded" />
                  <div className="flex-1 space-y-4">
                    <div className="h-4 w-24 bg-slate-200 animate-pulse rounded" />
                    <div className="h-8 w-3/4 bg-slate-200 animate-pulse rounded" />
                    <div className="h-4 w-full bg-slate-100 animate-pulse rounded" />
                    <div className="h-4 w-5/6 bg-slate-100 animate-pulse rounded" />
                    <div className="h-4 w-4/6 bg-slate-100 animate-pulse rounded" />
                  </div>
                </div>
              </div>
            </div>
            <div className="w-full lg:w-80">
              <div className="h-48 bg-slate-100 animate-pulse rounded" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-bmk-light p-4">
        <h2 className="text-3xl font-display font-bold text-bmk-blue mb-4">Product Not Found</h2>
        <Link to="/products"><Button variant="primary">Return to Catalogue</Button></Link>
      </div>
    );
  }

  const relatedProducts = PRODUCTS
    .filter(p => p.category === product.category && p.id !== product.id)
    .slice(0, 3);

  return (
    <div className="min-h-screen bg-bmk-light">
      {/* Breadcrumb */}
      <div className="bg-white border-b border-slate-200 py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center text-xs text-slate-500 overflow-x-auto whitespace-nowrap">
           <Link to="/" className="hover:text-bmk-primary">Home</Link>
           <ChevronRight size={12} className="mx-2" />
           <Link to="/products" className="hover:text-bmk-primary">Products</Link>
           <ChevronRight size={12} className="mx-2" />
           <span className="text-slate-700 font-medium">{product.domain}</span>
           <ChevronRight size={12} className="mx-2" />
           <Link to={`/products?category=${encodeURIComponent(product.category)}`} className="hover:text-bmk-primary">{product.category}</Link>
           <ChevronRight size={12} className="mx-2" />
           <span className="text-bmk-primary font-bold">{product.name}</span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col lg:flex-row gap-12">
          
          {/* Main Content Area */}
          <div className="flex-1">
            
            {/* Hero Area */}
            <div className="bg-white rounded-sm shadow-sm border border-slate-200 p-8 mb-8">
              <div className="flex flex-col md:flex-row gap-8">
                <div className="w-full md:w-2/5 flex items-center justify-center bg-slate-50 border border-slate-100 p-4">
                  <img src={product.image} alt={product.name} className="max-h-[300px] object-contain" />
                </div>
                <div className="flex-1">
                  <div className="text-xs font-bold text-bmk-primary uppercase tracking-wider mb-2">{product.category}</div>
                  <h1 className="text-3xl font-display font-bold text-bmk-primary mb-4">{product.name}</h1>
                  <p className="text-slate-600 mb-6 leading-relaxed">{product.description}</p>
                  
                  {/* Quick Specs */}
                  <div className="grid grid-cols-2 gap-y-2 gap-x-4 mb-8">
                    {product.specs.map((spec, i) => (
                      <div key={i} className="flex items-center text-sm text-slate-700">
                        <div className="w-1.5 h-1.5 bg-bmk-primary rounded-full mr-2"></div>
                        {spec}
                      </div>
                    ))}
                  </div>

                  <div className="flex gap-3">
                    <Link to={`/request-quote?product=${product.id}`}>
                      <Button size="md">Request Quote</Button>
                    </Link>
                    {product.datasheetUrl && (
                      <a href={product.datasheetUrl} download={`${product.name.replace(/\s+/g, '_')}_Datasheet.pdf`}>
                        <Button variant="outline" size="md"><Download size={18} className="mr-2" /> Datasheet</Button>
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Tabs Navigation */}
            <div className="flex border-b border-slate-200 mb-8 bg-white rounded-sm shadow-sm">
              <button 
                onClick={() => setActiveTab('overview')}
                className={`px-6 py-4 text-sm font-bold border-b-2 transition-colors flex items-center gap-2 ${activeTab === 'overview' ? 'border-bmk-primary text-bmk-primary' : 'border-transparent text-slate-500 hover:text-bmk-primary'}`}
              >
                <FileText size={16} /> Overview & Features
              </button>
              <button 
                onClick={() => setActiveTab('specs')}
                className={`px-6 py-4 text-sm font-bold border-b-2 transition-colors flex items-center gap-2 ${activeTab === 'specs' ? 'border-bmk-primary text-bmk-primary' : 'border-transparent text-slate-500 hover:text-bmk-primary'}`}
              >
                <Settings size={16} /> Technical Specifications
              </button>
              <button 
                onClick={() => setActiveTab('downloads')}
                className={`px-6 py-4 text-sm font-bold border-b-2 transition-colors flex items-center gap-2 ${activeTab === 'downloads' ? 'border-bmk-primary text-bmk-primary' : 'border-transparent text-slate-500 hover:text-bmk-primary'}`}
              >
                <Download size={16} /> Downloads
              </button>
            </div>

            {/* Tab Content */}
            <div className="bg-white rounded-sm shadow-sm border border-slate-200 p-8 min-h-[400px]">
              
              {activeTab === 'overview' && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                  <h3 className="text-xl font-display font-bold text-bmk-primary mb-4">Product Description</h3>
                  <p className="text-slate-600 leading-relaxed mb-8">
                    {product.longDescription || product.description}
                  </p>

                  <div className="grid md:grid-cols-2 gap-8">
                    <div>
                      <h4 className="font-bold text-bmk-primary mb-4 flex items-center gap-2">
                        <Star size={18} className="text-bmk-primary" /> Key Features
                      </h4>
                      <ul className="space-y-3">
                        {product.features?.map((feature, i) => (
                          <li key={i} className="flex items-start gap-3 text-sm text-slate-600">
                             <span className="mt-1.5 w-1.5 h-1.5 bg-bmk-primary rounded-full flex-shrink-0" />
                             {feature}
                          </li>
                        )) || <li className="text-sm text-slate-400">No specific features listed.</li>}
                      </ul>
                    </div>
                    <div>
                      <h4 className="font-bold text-bmk-primary mb-4 flex items-center gap-2">
                        <Layers size={18} className="text-bmk-primary" /> Typical Applications
                      </h4>
                      <ul className="space-y-3">
                        {product.applications?.map((app, i) => (
                          <li key={i} className="flex items-start gap-3 text-sm text-slate-600">
                             <span className="mt-1.5 w-1.5 h-1.5 bg-bmk-primary rounded-full flex-shrink-0" />
                             {app}
                          </li>
                        )) || <li className="text-sm text-slate-400">General industrial use.</li>}
                      </ul>
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === 'specs' && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                  <h3 className="text-xl font-display font-bold text-bmk-primary mb-6">Technical Data</h3>
                  
                  {product.technicalSpecification && (
                    <div className="mb-8 text-slate-600 leading-relaxed whitespace-pre-wrap">
                      {product.technicalSpecification}
                    </div>
                  )}

                  {product.specTable ? (
                    <div className="border border-slate-200 rounded-sm overflow-hidden">
                      <table className="w-full text-sm text-left">
                        <tbody className="divide-y divide-slate-100">
                          {Object.entries(product.specTable).map(([key, value], idx) => (
                            <tr key={key} className={idx % 2 === 0 ? 'bg-slate-50' : 'bg-white'}>
                              <td className="px-6 py-4 font-medium text-slate-700 w-1/3">{key}</td>
                              <td className="px-6 py-4 text-slate-600">{value}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <p className="text-slate-500 italic">Detailed specification table not available for this product.</p>
                  )}
                </motion.div>
              )}

               {activeTab === 'downloads' && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                   <h3 className="text-xl font-display font-bold text-bmk-primary mb-6">Documentation</h3>
                   <div className="grid gap-4">
                     {product.datasheetUrl && (
                       <div className="flex items-center justify-between p-4 border border-slate-200 rounded-sm hover:border-bmk-primary transition-colors group">
                          <div className="flex items-center gap-4">
                            <div className="w-10 h-10 bg-red-100 text-red-600 flex items-center justify-center rounded-sm font-bold text-xs">PDF</div>
                            <div>
                              <div className="font-bold text-slate-700 group-hover:text-bmk-primary">Technical Datasheet</div>
                              <div className="text-xs text-slate-500">Official Product Specifications</div>
                            </div>
                          </div>
                          <a href={product.datasheetUrl} download={`${product.name.replace(/\s+/g, '_')}_Datasheet.pdf`}>
                            <Button variant="ghost" size="sm"><Download size={16} /> Download</Button>
                          </a>
                       </div>
                     )}

                     {settings.terms_url && (
                        <div className="flex items-center justify-between p-4 border border-slate-200 rounded-sm hover:border-bmk-primary transition-colors group">
                           <div className="flex items-center gap-4">
                             <div className="w-10 h-10 bg-slate-100 text-slate-600 flex items-center justify-center rounded-sm font-bold text-xs">PDF</div>
                             <div>
                               <div className="font-bold text-slate-700 group-hover:text-bmk-primary">Standard Terms & Conditions</div>
                               <div className="text-xs text-slate-500">BMK Industries Policy</div>
                             </div>
                           </div>
                           <a href={settings.terms_url} target="_blank" rel="noreferrer">
                             <Button variant="ghost" size="sm"><Download size={16} /> Download</Button>
                           </a>
                        </div>
                     )}

                     {settings.policy_url && (
                        <div className="flex items-center justify-between p-4 border border-slate-200 rounded-sm hover:border-bmk-primary transition-colors group">
                           <div className="flex items-center gap-4">
                             <div className="w-10 h-10 bg-slate-100 text-slate-600 flex items-center justify-center rounded-sm font-bold text-xs">PDF</div>
                             <div>
                               <div className="font-bold text-slate-700 group-hover:text-bmk-primary">Company Policy</div>
                               <div className="text-xs text-slate-500">Privacy & Operational Guidelines</div>
                             </div>
                           </div>
                           <a href={settings.policy_url} target="_blank" rel="noreferrer">
                             <Button variant="ghost" size="sm"><Download size={16} /> Download</Button>
                           </a>
                        </div>
                     )}

                     {!product.datasheetUrl && !settings.terms_url && !settings.policy_url && (
                       <div className="text-center py-10 bg-slate-50 rounded-sm border border-dashed border-slate-200">
                         <FileText size={40} className="mx-auto text-slate-200 mb-4" />
                         <p className="text-slate-500 text-sm">No downloadable documentation currently available for this product.</p>
                         <Link to="/contact" className="text-bmk-primary text-xs font-bold hover:underline mt-2 inline-block">Contact support for technical data</Link>
                       </div>
                     )}
                   </div>
                </motion.div>
              )}
            </div>

            {/* Related Products */}
            <div className="mt-12">
              <h3 className="text-xl font-display font-bold text-bmk-primary mb-6">Related Products</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {relatedProducts.map(p => (
                  <Link key={p.id} to={`/products/${p.id}`} className="group block bg-white border border-slate-200 hover:shadow-lg transition-all rounded-sm overflow-hidden">
                    <div className="h-40 bg-slate-50 p-4 border-b border-slate-100">
                      <img src={p.image} alt={p.name} className="w-full h-full object-contain group-hover:scale-105 transition-transform" />
                    </div>
                    <div className="p-4">
                      <h4 className="font-bold text-bmk-primary text-sm mb-1 group-hover:text-bmk-primary-dark transition-colors">{p.name}</h4>
                      <p className="text-xs text-slate-500 line-clamp-2">{p.description}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>

          </div>

          {/* Sticky Sidebar */}
          <div className="w-full lg:w-80 flex-shrink-0">
             <div className="sticky top-24 space-y-6">
               <div className="bg-white p-6 rounded-sm shadow-md border-t-4 border-bmk-primary">
                 <h4 className="font-bold text-bmk-primary mb-2">Have a question?</h4>
                 <p className="text-sm text-slate-600 mb-6">Our engineering team is ready to assist with model selection and customization.</p>
                 
                 <Link to={`/request-quote?product=${product.id}`}>
                   <Button className="w-full mb-3 shadow-lg shadow-bmk-primary/20">
                     <Mail size={16} className="mr-2" /> Request Quote
                   </Button>
                 </Link>
                 
                 <div className="text-center">
                   <span className="text-xs text-slate-400">or call us at</span>
                   <div className="font-bold text-bmk-primary">+91 87359 11233</div>
                 </div>
               </div>

               <div className="bg-bmk-light p-6 rounded-sm border border-slate-200">
                  <h4 className="font-bold text-sm text-bmk-primary mb-4">Why BMK Industries?</h4>
                  <ul className="space-y-3">
                    {['ISO 9001:2015 Certified', 'Global Shipping', 'Technical Support', '1 Year Warranty'].map((item, i) => (
                      <li key={i} className="flex items-center gap-2 text-xs text-slate-700 font-medium">
                        <div className="w-1 h-1 bg-bmk-primary rounded-full" /> {item}
                      </li>
                    ))}
                  </ul>
               </div>
             </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default ProductDetail;