import { Product, ProductCategory, ProductDomain, ServiceStat } from './types';

export const DOMAIN_STRUCTURE = [
  {
    name: ProductDomain.PRESSURE,
    categories: [
      ProductCategory.PRESSURE_SWITCHES,
      ProductCategory.SEALS,
      ProductCategory.PRESSURE_GAUGES,
      ProductCategory.PRESSURE_TRANSMITTERS
    ]
  },
  {
    name: ProductDomain.TEMPERATURE,
    categories: [
      ProductCategory.TEMP_SWITCHES,
      ProductCategory.TEMP_GAUGES,
      ProductCategory.TEMP_TRANSMITTERS
    ]
  },
  {
    name: ProductDomain.LEVEL,
    categories: [
      ProductCategory.LEVEL_SWITCHES,
      ProductCategory.LEVEL_GAUGES
    ]
  },
  {
    name: ProductDomain.VALVES_ACC,
    categories: [
      ProductCategory.VALVES,
      ProductCategory.ACCESSORIES
    ]
  },
  {
    name: ProductDomain.ELECTRICAL,
    categories: [
      ProductCategory.ELECTRICAL
    ]
  }
];

export const PRODUCTS: Product[] = [];

export const STATS: ServiceStat[] = [
  { label: 'Years of Excellence', value: '25+' },
  { label: 'Countries Served', value: 'Global' },
  { label: 'Projects Completed', value: '1,500+' },
  { label: 'Quality Standards', value: 'ISO 9001' },
];

export const INDUSTRIES = [
  { 
    name: 'Oil & Gas', 
    image: 'https://picsum.photos/600/400?random=1',
    description: 'Robust instrumentation for upstream, midstream, and downstream operations.',
    icon: 'Drill'
  },
  { 
    name: 'Chemical', 
    image: 'https://picsum.photos/600/400?random=2',
    description: 'Corrosion-resistant solutions for aggressive chemical processing environments.',
    icon: 'FlaskConical'
  },
  { 
    name: 'Petrochemical', 
    image: 'https://picsum.photos/600/400?random=3',
    description: 'Precision monitoring for refining and petrochemical manufacturing.',
    icon: 'Factory'
  },
  { 
    name: 'Power Generation', 
    image: 'https://picsum.photos/600/400?random=4',
    description: 'High-temperature and pressure instruments for thermal and nuclear power plants.',
    icon: 'Zap'
  },
  { 
    name: 'Water Treatment', 
    image: 'https://picsum.photos/600/400?random=5',
    description: 'Reliable measurement for water purification and wastewater management.',
    icon: 'Leaf'
  },
  { 
    name: 'Pharmaceuticals', 
    image: 'https://picsum.photos/600/400?random=6',
    description: 'Hygienic and sanitary instrumentation meeting strict regulatory standards.',
    icon: 'Activity'
  },
  { 
    name: 'Manufacturing', 
    image: 'https://picsum.photos/600/400?random=7',
    description: 'Automation and control solutions for diverse manufacturing industries.',
    icon: 'Anvil'
  }
];

export const QUALITY_PROCESS = [
  { title: 'Raw Material Inspection', desc: 'Rigorous chemical and physical testing of all incoming materials to ensure grade compliance.' },
  { title: 'Precision Manufacturing', desc: 'Advanced CNC machining and automated assembly processes for dimensional accuracy.' },
  { title: 'Calibration & Testing', desc: 'Manual 5-point calibration checking against master standards traceable to international labs.' },
  { title: 'Performance Verification', desc: 'Hydro testing, leakage testing, and endurance testing under simulated operating conditions.' },
  { title: 'Final Quality Assurance', desc: 'Pre-dispatch inspection and certification generation to ensure 100% defect-free delivery.' },
];