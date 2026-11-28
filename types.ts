export enum ProductDomain {
  PRESSURE = 'Pressure Instrumentation',
  TEMPERATURE = 'Temperature Instrumentation',
  LEVEL = 'Level Instrumentation',
  VALVES_ACC = 'Valves & Accessories',
  ELECTRICAL = 'Flameproof Products'
}

export enum ProductCategory {
  PRESSURE_GAUGES = 'Pressure Gauges',
  TEMP_GAUGES = 'Temperature Gauges',
  LEVEL_GAUGES = 'Level Gauges',
  PRESSURE_TRANSMITTERS = 'Pressure Transmitters',
  TEMP_TRANSMITTERS = 'Temperature Transmitters',
  PRESSURE_SWITCHES = 'Pressure Switches',
  TEMP_SWITCHES = 'Temperature Switches',
  LEVEL_SWITCHES = 'Level Switches',
  VALVES = 'Needle & Manifold Valves',
  SEALS = 'Diaphragm Seals',
  ACCESSORIES = 'Instrumentation Accessories',
  ELECTRICAL = 'Flameproof Electrical Products'
}

export type ProductCategoryType = ProductCategory | string;
export type ProductDomainType = ProductDomain | string;

export interface CustomCategory {
  name: string;
  domain: string;
}

export interface Product {
  id: string;
  name: string;
  domain: ProductDomainType;
  category: ProductCategoryType;
  description: string;
  longDescription?: string;
  image: string;
  features: string[];
  applications: string[];
  specs: string[];
  specTable?: Record<string, string>;
  technicalSpecification?: string; // New field
  featured?: boolean;
  datasheetUrl?: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
}

export interface ServiceStat {
  label: string;
  value: string;
}